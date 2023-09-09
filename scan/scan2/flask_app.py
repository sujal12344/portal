import fcntl
import os
import traceback
from datetime import datetime
from time import time
import pywaves as pw
from scan2.tools.typeenum import NftType

from apscheduler.schedulers.background import BackgroundScheduler
from flask import Flask, jsonify, request
from scan2.flaskappwrapper import FlaskAppWrapper
from scan2.parser.duckachievementparser import DuckAchievementParser
from scan2.parser.turtleachievementparser import TurtleAchievementParser
from scan2.marketdata.eggpriceparser import EggPriceParser
from scan2.marketdata.marketdataparser import MarketDataParser
from scan2.tools.ext import cache

flask_app = Flask(__name__)

@flask_app.after_request
def after_request(response):
    response.headers.add('Access-Control-Allow-Origin', '*')
    # response.headers.add('Access-Control-Allow-Headers', 'Content-Type,Authorization')
    response.headers.add('Access-Control-Allow-Headers', '*')
    response.headers.add('Access-Control-Allow-Methods', 'GET,POST,DELETE,OPTIONS')
    return response

app = FlaskAppWrapper(flask_app)
app.register_extensions()
duck_achievement_parser = DuckAchievementParser(NftType.DUCK, '',
                                                ["A", "B", "C", "D", "E", "F", "G", "H", "I", "K", "L", "M", "N", "O"],
                                                ["S", "T"], ["A", "B", "C", "D", "E", "F", "G", "H", "I", "K"],
                                                ["R", "G", "B", "Y"])
turtle_achievement_parser = TurtleAchievementParser(NftType.TURTLE, 'trtl', ["A", "B", "C", "D"], [], [],
                                                    ["R", "G", "S", "D"])

egg_price_parser = EggPriceParser()
marketdata_parser = MarketDataParser()

duck_achievement_sched = BackgroundScheduler(daemon=True)
duck_achievement_sched.add_job(duck_achievement_parser.parse, 'interval', seconds=60, next_run_time=datetime.now())
duck_achievement_sched.start()

turtle_achievement_sched = BackgroundScheduler(daemon=True)
turtle_achievement_sched.add_job(turtle_achievement_parser.parse, 'interval', seconds=60, next_run_time=datetime.now())
turtle_achievement_sched.start()
# 
# f1 = open("egg.lock", "wb")
# try:
#     fcntl.flock(f1.fileno(), fcntl.LOCK_EX | fcntl.LOCK_NB)
#     egg_price_sched = BackgroundScheduler(daemon=True)
#     egg_price_sched.add_job(egg_price_parser.parse, 'interval', seconds=60, next_run_time=datetime.now())
#     egg_price_sched.start()
#     print("Egg data started")
# except:
#     print("Egg data locked")
# 
# f2 = open("marketdata.lock", "wb")
# try:
#     fcntl.flock(f2.fileno(), fcntl.LOCK_EX | fcntl.LOCK_NB)
#     marketdata_sched = BackgroundScheduler(daemon=True)
#     marketdata_sched.add_job(marketdata_parser.parse, 'interval', seconds=60, next_run_time=datetime.now())
#     marketdata_sched.start()
#     print("Marketdata started")
# except:
#     print("Marketdata locked")

@cache.cached(timeout=600, query_string=True)
def market():
    """ Function which is triggered in flask app """
    start = time()
    print("/market endpoint called")
    rarities = request.args.get("rarities", "").split(",")
    canbreed = request.args.get("canbreed", "").split(",")
    achievement = request.args.get("achievement", "False").split(",")
    genes = request.args.get("genes", "").split(",")

    result = marketdata_parser.market_result_list(rarities, genes, canbreed, achievement, True)

    end = time()
    print("/market endpoint needed" + str(end - start) + " seconds")
    return jsonify(result)


@cache.cached(timeout=600, query_string=True)
def market_signature():
    """ Function which is triggered in flask app """
    ts = int(round(datetime.timestamp(datetime.now()) * 1000))
    GAME_TRANSFER_SEED = os.environ['GAME_TRANSFER_SEED']
    acc = pw.Address(seed=GAME_TRANSFER_SEED)

    start = time()
    print("/market endpoint called")
    rarity = request.args.get("rarities", "")
    canbreed = request.args.get("canbreed", "")
    achievement = request.args.get("achievement", "False")
    genes = request.args.get("genes", "")

    result = \
        marketdata_parser.market_result_list([rarity], [genes], [int(canbreed == 'true')], [achievement], True,
                                             size=10)[0]

    data_to_sign = {"rarity": rarity, "canbreed": canbreed, "achievement": achievement, "genes": genes,
                    "price": result["marketPrice"], "timestamp": ts}
    string = rarity + ";" + canbreed + ";" + achievement + ";" + genes + ";" + str(result["marketPrice"]) + ";" + str(
        ts)
    tempData = str.encode(string)
    signed_data = pw.crypto.sign(acc.privateKey, tempData)
    print(signed_data, tempData)

    result["signature"] = signed_data
    result["signData"] = data_to_sign
    result["pubKey"] = acc.publicKey
    result["signDataString"] = string

    end = time()
    print("/market endpoint needed" + str(end - start) + " seconds")
    return jsonify(result)


@cache.cached(timeout=600, query_string=True)
def market_items_signature():
    """ Function which is triggered in flask app """
    ts = int(round(datetime.timestamp(datetime.now()) * 1000))
    GAME_TRANSFER_SEED = os.environ['GAME_TRANSFER_SEED']
    acc = pw.Address(seed=GAME_TRANSFER_SEED)

    item = request.args.get("item", "ART-*?")

    result = marketdata_parser.get_market_data_artefact(item)
    dataToSign = {}
    dataToSign["item"] = item
    dataToSign["price"] = result["marketPrice"]
    dataToSign["timestamp"] = ts
    string = item + ";" + str(result["marketPrice"]) + ";" + str(ts)
    tempData = str.encode(string)
    signedData = pw.crypto.sign(acc.privateKey, tempData)
    print(signedData, tempData)

    result["signature"] = signedData
    result["signData"] = dataToSign
    result["pubKey"] = acc.publicKey
    result["signDataString"] = string

    return jsonify(result)


@cache.cached(timeout=600, query_string=True)
def market_prices():
    """ Function which is triggered in flask app """
    rarities = request.args.get("rarities", "").split(",")
    canbreed = request.args.get("canbreed", "").split(",")
    achievement = request.args.get("achievement", "False").split(",")
    genes = request.args.get("genes", "").split(",")

    result = marketdata_parser.market_result_list(rarities, genes, canbreed, achievement)

    return jsonify(result)


@cache.cached(timeout=60, query_string=True)
def achievements():
    """ Method to load achievements and numbers from ducks """
    data = duck_achievement_parser.nfts
    s = request.args.get("ids", "")
    if s == "":
        return jsonify(data)

    li = s.split(",")
    new_ducks_dic = {}
    for n in li:
        new_ducks_dic[n] = data.get(n, {})
    return jsonify(new_ducks_dic)


@cache.cached(timeout=60, query_string=True)
def trtl_achievements():
    """ Method to load achievements and numbers from turtles """
    data = turtle_achievement_parser.nfts
    s = request.args.get("ids", "")
    if s == "":
        return jsonify(data)

    li = s.split(",")
    new_ducks_dic = {}
    for n in li:
        new_ducks_dic[n] = data.get(n, {})
    return jsonify(new_ducks_dic)


# Add endpoint for the action function
app.add_endpoint('/achievements', 'achievements', achievements, methods=['GET'])
app.add_endpoint('/market', 'market', market, methods=['GET'])
app.add_endpoint('/market-prices', 'market-prices', market_prices, methods=['GET'])
app.add_endpoint('/market/items/signature', 'market-items-signature', market_items_signature, methods=['GET'])
app.add_endpoint('/market/signature', 'market-signature', market_signature, methods=['GET'])
app.add_endpoint('/trtl/achievements', 'trtl_achievements', trtl_achievements, methods=['GET'])


def create_app():
    return app.run(debug=True)


if __name__ == "__main__":
    app.run(debug=True).run(debug=True)
