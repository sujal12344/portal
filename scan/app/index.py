import fcntl
import os
import traceback
import pywaves as pw
import json
from datetime import datetime
from distutils.util import strtobool
from time import time

from apscheduler.schedulers.background import BackgroundScheduler
from flask import Flask, jsonify, request

from achievements_handler import parse as ac_parse
from prices_handler import get_market_data as parse_market, get_market_and_store, get_egg_price_from_swop, cache, get_market_data_artefact

#
FINISHEDGENS = ["A", "B", "C", "D", "E", "F", "G", "H"]


def link(*args):
    return os.path.join(os.path.dirname(__file__), *args)


app = Flask(__name__)
cache.init_app(app, config={'CACHE_TYPE': 'simple'})

ac = {}  # global achievements

def throttle_achievements():
    global ac
    print("Downloading achievements")
    a = ac_parse(1)
    if len(str(a)) < 1000:
        print("Duxplorer's node1 didn't reply correctly. Trying node2.")
        a = ac_parse(2)
    if len(str(a)) < 1000:
        print("Didn't manage to reload achievements. Will use cash version.")
    else:
        ac = a
        print("Achievements updated.")


def throttle_market():
    print("Downloading market data")
    try:
        get_market_and_store()
    except Exception as e:
        print("Downloading marketdata failed!")
        print(e)


def throttle_egg_price():
    print("Downloading swop waves/egg data")
    try:
        get_egg_price_from_swop()
    except Exception as e:
        print("Downloading egg data failed!")
        print(e)


sched = BackgroundScheduler(daemon=True)
sched.add_job(throttle_achievements, 'interval', seconds=60, next_run_time=datetime.now())
sched.start()

f1 = open("marketdata.lock", "wb")
try:
    fcntl.flock(f1.fileno(), fcntl.LOCK_EX | fcntl.LOCK_NB)
    sched2 = BackgroundScheduler(daemon=True)
    sched2.add_job(throttle_market, 'interval', seconds=60, next_run_time=datetime.now())
    sched2.start()
except:
    print("Marketdata locked")

f2 = open("egg.lock", "wb")
try:
    fcntl.flock(f2.fileno(), fcntl.LOCK_EX | fcntl.LOCK_NB)
    sched3 = BackgroundScheduler(daemon=True)
    sched3.add_job(throttle_egg_price, 'interval', seconds=60, next_run_time=datetime.now())
    sched3.start()
except:
    print("Egg locked")


@app.after_request
def after_request(response):
    response.headers.add('Access-Control-Allow-Origin', '*')
    # response.headers.add('Access-Control-Allow-Headers', 'Content-Type,Authorization')
    response.headers.add('Access-Control-Allow-Headers', '*')
    response.headers.add('Access-Control-Allow-Methods', 'GET,POST,DELETE,OPTIONS')
    return response


@cache.memoize(timeout=900)
def create_market_result_list(rarities, genes, canbreed, achievement, with_trades=False, size=20):
    print("Creating uncached results")
    result = []
    for i in range(len(rarities)):
        try:
            extinct = False
            genes_one = genes[i] if len(genes) > i else ""
            breed_one = (0 if int(canbreed[i]) == 1 else 1) if len(canbreed) > i else 0
            achievement_one = bool(strtobool(achievement[i])) if len(achievement) > i else False
            if any(s in genes_one for s in FINISHEDGENS):
                extinct = True
            result.append(
                parse_market(int(float(rarities[i])), breed_one, achievement_one, extinct, "W" in genes_one, with_trades,size=20)
            )
        except Exception as e:
            print(e)
            print(i, rarities, canbreed, achievement, genes)
            result.append(
                {"marketPrice": int(0), "lastTrades": []}
            )
            traceback.print_exc()
    return result


@app.route("/market")
@cache.cached(timeout=600, query_string=True)
def get_market():
    start = time()
    print("/market endpoint called")
    rarities = request.args.get("rarities", "").split(",")
    canbreed = request.args.get("canbreed", "").split(",")
    achievement = request.args.get("achievement", "False").split(",")
    genes = request.args.get("genes", "").split(",")

    result = create_market_result_list(rarities, genes, canbreed, achievement, True)

    end = time()
    print("/market endpoint needed" + str(end - start) + " seconds")
    return jsonify(result)

@app.route("/market/signature")
@cache.cached(timeout=600, query_string=True)
def get_market_with_signature():
    ts = int(round(datetime.timestamp(datetime.now())* 1000))
    GAME_TRANSFER_SEED = os.environ['GAME_TRANSFER_SEED']
    acc = pw.Address(seed=GAME_TRANSFER_SEED)

    start = time()
    print("/market endpoint called")
    rarity = request.args.get("rarities", "")
    canbreed = request.args.get("canbreed", "")
    achievement = request.args.get("achievement", "False")
    genes = request.args.get("genes", "")

    result = create_market_result_list([rarity], [genes], [int(canbreed == 'true')], [achievement], True,size=10)[0]


    dataToSign={}
    dataToSign["rarity"]=rarity
    dataToSign["canbreed"]=canbreed
    dataToSign["achievement"]=achievement
    dataToSign["genes"]=genes
    dataToSign["price"]= result["marketPrice"]
    dataToSign["timestamp"]=ts
    string=rarity+";"+canbreed+";"+achievement+";"+genes+";"+str(result["marketPrice"])+";"+str(ts)
    tempData = str.encode(string)
    signedData = pw.crypto.sign(acc.privateKey,tempData)
    print(signedData, tempData)

    result["signature"]= signedData
    result["signData"]=dataToSign
    result["pubKey"]= acc.publicKey
    result["signDataString"]=string

    end = time()
    print("/market endpoint needed" + str(end - start) + " seconds")
    return jsonify(result)

@app.route("/market/items/signature")
@cache.cached(timeout=600, query_string=True)
def get_market_items_with_signature():
    ts = int(round(datetime.timestamp(datetime.now())* 1000))
    GAME_TRANSFER_SEED = os.environ['GAME_TRANSFER_SEED']
    acc = pw.Address(seed=GAME_TRANSFER_SEED)

    item = request.args.get("item","ART-*?")


    result = get_market_data_artefact(item)
    dataToSign={}
    dataToSign["item"]=item
    dataToSign["price"]= result["marketPrice"]
    dataToSign["timestamp"]=ts
    string=item+";"+str(result["marketPrice"])+";"+str(ts)
    tempData = str.encode(string)
    signedData = pw.crypto.sign(acc.privateKey,tempData)
    print(signedData, tempData)

    result["signature"]= signedData
    result["signData"]=dataToSign
    result["pubKey"]= acc.publicKey
    result["signDataString"]=string

    return jsonify(result)



@app.route("/market-prices")
@cache.cached(timeout=600, query_string=True)
def get_market_prices():
    rarities = request.args.get("rarities", "").split(",")
    canbreed = request.args.get("canbreed", "").split(",")
    achievement = request.args.get("achievement", "False").split(",")
    genes = request.args.get("genes", "").split(",")

    result = create_market_result_list(rarities, genes, canbreed, achievement)

    return jsonify(result)


@app.route("/achievements")
def get_achievements():
    data = ac

    s = request.args.get("ids", "")
    if s == "":
        return jsonify(data)

    li = s.split(",")
    new_ducks_dic = {}
    for n in li:
        new_ducks_dic[n] = data.get(n, {})
    return jsonify(new_ducks_dic)


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5001)
