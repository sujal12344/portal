import os
import re
import statistics
from json import loads
from time import time
import traceback

from flask_caching import Cache
from pymongo import MongoClient, UpdateOne
from requests import get

cache = Cache()

url = os.environ.get("DUXPLORER_URL", "https://node2.duxplorer.com")
url2 = os.environ.get("RESERVE_DUXPLORER_URL", "https://duxplorer.com")
node = os.environ.get("NODE_URL", "https://cluster.node.turtlenetwork.eu")

mongoConnection = os.environ.get("MONGO_URI", "mongodb://root:example@localhost:27017/?authSource=admin")
database = os.environ.get("DATABASE", "cache")

SWOP_EGG_POOL = "3PNVFWopwCD9CgGXkpYWEY94oQ5XCAEXBmQ"

GENERATIONS = ["H", "I", "K", "L", "M", "N", "O"]
GENS = ["A", "B", "C", "D", "E", "F", "H", "I", "K", "L", "M", "N", "O", "S", "T"]
FINISHEDGENS = ["A", "B", "C", "D", "E", "F", "G", "H"]
COLORS = ["R", "G", "B", "Y"]


def link(*args):
	return os.path.join(os.path.dirname(__file__), *args)


def get_genotype(ss):
	gen = ""
	s = ss.split("-")[1]
	for g in (GENS + ["W"]):
		amount = len(re.findall(g, s))
		if amount > 0:
			gen += str(amount) + g
	return gen + "-" + ss[-2]


def get_gens_amount(s):
	s, amount = s.split("-")[1], 0
	for g in GENS:
		if g in s:
			amount += 1
	return amount


def get_breeder():
	try:
		return loads(get(url + "/breeding/json").text)["duckData"]
	except:
		return loads(get(url2 + "/breeding/json").text)["duckData"]


def get_incubator():
	try:
		return loads(get(url + "/hatching/json").text)["duckData"]
	except:
		return loads(get(url2 + "/hatching/json").text)["duckData"]


def parse_market(start=0):
	try:
		return loads(get(url + "/api/v0/auction/?start=" + str(start)).text)["auctionData"]
	except:
		return loads(get(url2 + "/api/v0/auction/?start=" + str(start)).text)["auctionData"]


def get_swop_data(start=1621504800000):
	return loads(
		get("https://api.wavesplatform.com/v0/transactions/invoke-script?timeStart=" + str(start) + "&timeEnd=" + str(
			start + 3600000) + "&function=exchange&dapp=" + SWOP_EGG_POOL + "&sort=asc&limit=100").text)


def get_egg_price_collection():
	client = MongoClient(mongoConnection)
	db = client[database]
	return db["eggprice"]


def get_marketdata_collection():
	client = MongoClient(mongoConnection)
	db = client[database]
	return db["marketdata"]


def get_price_for_trade(tx: str):
	result = loads(get(node + "/transactions/info/" + tx).text)
	payment = result["payment"][0]
	received = result["stateChanges"]["transfers"][0]
	amount_egg = 0
	amount_waves = 0
	payment_assetId = payment['assetId']
	received_assetId = received['asset']

	if payment_assetId == "JCGDtrVy64cCJ1wCKfCaiNQMnyYwii71TbE5QeAHfxgF":
		amount_egg += (payment["amount"] / 100)
	elif payment_assetId is None:
		amount_waves += (payment["amount"] / 1_0000_0000)
	elif payment_assetId == "C1iWsKGqLwjHUndiQ7iXpdmPum9PeCDFfyXBdJJosDRS":
		amount_egg += (payment["amount"] / 1_0000_0000)

	if received_assetId == "JCGDtrVy64cCJ1wCKfCaiNQMnyYwii71TbE5QeAHfxgF":
		amount_egg += (received["amount"] / 100)
	elif received_assetId is None:
		amount_waves += (received["amount"] / 1_0000_0000)
	elif received_assetId == "C1iWsKGqLwjHUndiQ7iXpdmPum9PeCDFfyXBdJJosDRS":
		amount_egg += (received["amount"] / 1_0000_0000)

	return amount_waves / amount_egg


def find_egg_price_timestamp(timestamp):
	egg_price_collection = get_egg_price_collection()

	find = {"end": {"$gte": timestamp}, "start": {"$lt": timestamp}}
	print(find)
	cursor = list(egg_price_collection.find(find).limit(1))
	if cursor:
		return cursor[0]["median_price"]
	else:
		return 0



def get_egg_price(val):
	egg_price = find_egg_price_timestamp(val["timestamp"])
	if egg_price != 0:
		return egg_price
	else:
		return 0


def add_normalized_price(data):
	print("Start normalize data")
	for idx, val in enumerate(data):
		print(val)
		eggPrice = get_egg_price(val)
		if val['eggSell']:
			val['normalizedPrice'] = val["amount"]
			if eggPrice !=0:
				val['normalizedPriceWaves'] = val["amount"] * eggPrice
		else:
			if eggPrice !=0:
				val['normalizedPrice'] = round(val["amount"] / eggPrice)
			val['normalizedPriceWaves'] = val["amount"]
		data[idx] = val
	return data


def update_old_data():
	marketdata_collection = get_marketdata_collection()
	find = {"$or": [{"normalizedPrice": { "$not": { "$gt": 0 } }}, {"normalizedPriceWaves": { "$not": { "$gt": 0 } }}],"timestamp": {"$gt": 1634245200000}}
	data_entries = list(marketdata_collection.find(find))
	print("Amount old data that needs update:", len(data_entries))

	operations = []
	for item in data_entries:
		eggPrice = get_egg_price(item)
		if eggPrice !=0:
			if item["eggSell"] == False:
				operations.append(
					UpdateOne({'_id': item['_id']}, {
						'$set': {'normalizedPrice': round(item["amount"] / eggPrice), 'normalizedPriceWaves': item["amount"]}})
				)
			else:
				operations.append(
					UpdateOne({'_id': item['_id']}, {
						'$set': {'normalizedPrice': item["amount"], 'normalizedPriceWaves': item["amount"] * eggPrice}})
				)
			if len(operations) > 50:
				marketdata_collection.bulk_write(operations, ordered=False)
				print("Marketdata collection updated with " + str(len(operations)) + " items.")
				operations=[]

	if len(operations) > 0:
		marketdata_collection.bulk_write(operations, ordered=False)
		print("Marketdata final collection updated with " + str(len(operations)) + " items.")

	else:
		print("Marketdata update operations seems empty!")


def get_market_and_store():
	marketdata_collection = get_marketdata_collection()
	data_entries = marketdata_collection.count_documents({})
	try:
		update_old_data()
		if data_entries == 0:
			print("Start initial marketplace sync")
			data = parse_market()
			data = add_normalized_price(data)
			marketdata_collection.insert_many(data)
			print("Finish initial sync")
		else:
			print("Continue marketplace sync!")
			sort = [("timestamp", -1)]
			last_item = marketdata_collection.find({}).sort(sort).limit(1)[0]
			data = parse_market(last_item["timestamp"])
			data.pop(0)
			if len(data) != 0:
				data = add_normalized_price(data)
				marketdata_collection.insert_many(data)
		print("Database synced")
	except Exception as e:
		print(e)
		print(traceback.format_exc())
		print("Database synced failed")


def get_median_price_for_time(start):
	egg_price_collection = get_egg_price_collection()
	data_endpoint = get_swop_data(start)
	useful_data = data_endpoint["data"]
	price_list = []
	for entry in useful_data:
		tx_data = entry["data"]
		price = get_price_for_trade(tx_data["id"])
		price_list.append(price)
	if len(price_list) != 0:
		median = statistics.median(price_list)
	else:
		print("Using last known price as median price since no trades")
		sort = [("end", -1)]
		last_item = egg_price_collection.find({}).sort(sort).limit(1)[0]
		median = last_item['median_price']
	data = {"start": start, "end": start + 3600000, "median_price": median}
	egg_price_collection.insert_one(data)


@cache.memoize(timeout=900)
def get_market_from_database(marketdata_collection=None, find=None, sort=None):
	if sort is None:
		sort = [("timestamp", -1)]
	print("Get uncached marketdata")
	if marketdata_collection is None:
		marketdata_collection = get_marketdata_collection()
	if find is None:
		find = {}
	return list(marketdata_collection.find(find).sort(sort))


def get_egg_price_from_swop():
	egg_price_collection = get_egg_price_collection()
	data_entries = egg_price_collection.count_documents({})
	if data_entries == 0:
		first_trade_ever = 1621504800000
		get_median_price_for_time(first_trade_ever)
	else:
		last_item = egg_price_collection.find({}).sort([("end", -1)]).limit(1)[0]
		new_start = last_item['end']
		current_time = round(time() * 1000)
		while new_start + 3600000 < current_time:
			get_median_price_for_time(new_start)
			new_start += 3600000
			current_time = round(time() * 1000)
			print("Update timestamp starting " + str(new_start))
	print("Egg data synced")


@cache.memoize(timeout=900)
def calculate_fair_price(marketdata_collection, rarity, children, achievement=False, has_extinct_genes=False,
						 all_ducks=True, size=20):
	find = {"hasChildren": children,
			"normalizedPriceWaves": {"$gt": 0}
			}
	if not all_ducks:
		if achievement:
			find["rawAchievements"] = {"$ne": ""}
		else:
			find["rawAchievements"] = ""

		if has_extinct_genes:
			regex = ""
			for gen in FINISHEDGENS:
				regex += gen + "|"
			regex = regex[:-1]
			find["duckName"] = {'$regex': '^DUCK-.*(' + regex + ').*-.*'}
		else:
			UNFINISEDGENS = [i for i in GENS if i not in FINISHEDGENS]
			regex = ""
			for gen in UNFINISEDGENS:
				regex += gen + "|"
			regex = regex[:-1]
			find["duckName"] = {'$regex': '^DUCK-.*(' + regex + ').*-.*'}
	li = get_market_from_database(marketdata_collection, find)
	listRemoveJackpot = []
	for n in li:
		if "DUCK-W" not in n["duckName"]:
			listRemoveJackpot.append(n)

	newList = []
	for n in listRemoveJackpot:
		if (rarity + 5) > n["rarity"] > (rarity - 5):
			newList.append(n)
		if len(newList) == size:
			break

	if len(newList) == 0:
		fair_price = 0
	else:
		fair_price = statistics.median_high([n["normalizedPriceWaves"] for n in newList])

	return (fair_price, listRemoveJackpot)


@cache.memoize(timeout=900)
def calculate_fair_price_jackpot(marketdata_collection):
	find = {
		"normalizedPriceWaves": {"$gt": 0},
		"duckName": {'$regex': '^DUCK-.*W.*-JU'}

	}
	li = get_market_from_database(marketdata_collection, find)
	fair_price = statistics.median([n["normalizedPriceWaves"] for n in li[:20]])
	return (fair_price, li)


@cache.memoize(timeout=900)
def calculate_fair_price_items(marketdata_collection, item="ART-*?"):
	find = {
		"duckName": {'$regex': item}

	}
	li = get_market_from_database(marketdata_collection, find)
	if len(li) == 0:
		fair_price = 10_0000_0000
	else:
		fair_price = statistics.median([n["normalizedPriceWaves"] for n in li[:20]])
	return (fair_price, li)


@cache.memoize(timeout=900)
def get_market_data_normal(rarity, children, achievement=False, has_extinct_genes=False, with_trades=False, size=20):
	marketdata_collection = get_marketdata_collection()
	detailed_fair_price = calculate_fair_price(marketdata_collection, rarity, children, achievement,
											   has_extinct_genes, all_ducks=False, size=size)

	if achievement or has_extinct_genes:
		base_fair_price = calculate_fair_price(marketdata_collection, rarity, children, all_ducks=True, size=size)
		if (len(detailed_fair_price[1]) <= 3 and len(base_fair_price[1]) > 5) or base_fair_price[0] > \
				detailed_fair_price[0]:

			if with_trades:
				last_trades = [{"timestamp": n["timestamp"], "amount": int(n["normalizedPriceWaves"])} for n in
							   base_fair_price[1]]
				return {"marketPrice": int(base_fair_price[0]), "lastTrades": last_trades}
			else:
				return {"marketPrice": int(base_fair_price[0])}

	if with_trades:
		last_trades = [{"timestamp": n["timestamp"], "amount": int(n["normalizedPriceWaves"])} for n in
					   detailed_fair_price[1]]

		return {"marketPrice": int(detailed_fair_price[0]), "lastTrades": last_trades}

	return {"marketPrice": int(detailed_fair_price[0])}


@cache.memoize(timeout=900)
def get_market_data_jackpot(with_trades=False):
	marketdata_collection = get_marketdata_collection()
	detailed_fair_price = calculate_fair_price_jackpot(marketdata_collection)
	if with_trades:
		last_trades = [{"timestamp": n["timestamp"], "amount": int(n["normalizedPriceWaves"])} for n in
					   detailed_fair_price[1]]
		return {"marketPrice": int(detailed_fair_price[0]), "lastTrades": last_trades}

	return {"marketPrice": int(detailed_fair_price[0])}


@cache.memoize(timeout=900)
def get_market_data_artefact(item, with_trades=True):
	marketdata_collection = get_marketdata_collection()
	detailed_fair_price = calculate_fair_price_items(marketdata_collection, item)
	if with_trades:
		last_trades = [{"timestamp": n["timestamp"], "amount": int(n["normalizedPriceWaves"])} for n in
					   detailed_fair_price[1]]
		return {"marketPrice": int(detailed_fair_price[0]), "lastTrades": last_trades}

	return {"marketPrice": int(detailed_fair_price[0])}


@cache.memoize(timeout=900)
def get_market_data(rarity, children, achievement=False, has_extinct_genes=False, jackpot=False, with_trades=False,
					size=20):
	if jackpot:
		print("get jackpot data")
		return get_market_data_jackpot(with_trades)
	else:
		return get_market_data_normal(rarity, children, achievement, has_extinct_genes, with_trades, size)
