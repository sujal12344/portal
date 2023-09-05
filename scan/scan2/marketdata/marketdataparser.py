import os
import statistics
import traceback
from distutils.util import strtobool

from flask_caching import Cache
from requests import get
from json import loads

from pymongo import UpdateOne

from scan2.marketdata.databaseclient import DatabaseClient


class MarketDataParser:
	cache = None

	def __init__(self, cache: Cache):
		self.urls = ["https://node2.duxplorer.com", "https://duxplorer.com"]
		self.node = os.environ.get("NODE_URL", "https://cluster.node.turtlenetwork.eu")
		self.db_client = DatabaseClient()
		self.finished_gens = ["A", "B", "C", "D", "E", "F", "G", "H"]
		self.gens = ["A", "B", "C", "D", "E", "F", "H", "I", "K", "L", "M", "N", "O", "S", "T"]
		self.cache = cache

	def parse(self):
		marketdata_collection = self.db_client.get_marketdata_collection()
		data_entries = marketdata_collection.estimated_document_count()
		try:
			self.update_old_data()
			if data_entries == 0:
				print("Start initial marketplace sync")
				data = self.parse_market()
				data = self.add_normalized_price(data)
				marketdata_collection.insert_many(data)
				print("Finish initial sync")
			else:
				print("Continue marketplace sync!")
				sort = [("timestamp", -1)]
				last_item = marketdata_collection.find().sort(sort).limit(1)
				record = next(last_item, None)
				data = self.parse_market(record["timestamp"])
				data.pop(0)
				if len(data) != 0:
					data = self.add_normalized_price(data)
					marketdata_collection.insert_many(data)
			print("Database synced")
		except Exception as e:
			print(e)
			print(traceback.format_exc())
			print("Database synced failed")

	def parse_market(self, start=0):
		for url in self.urls:
			try:
				return loads(get(url + "/api/v0/auction/?start=" + str(start)).text)["auctionData"]
			except Exception:
				continue

	def update_old_data(self):
		marketdata_collection = self.db_client.get_marketdata_collection()
		find = {"$or": [{"normalizedPrice": {"$not": {"$gt": 0}}}, {"normalizedPriceWaves": {"$not": {"$gt": 0}}}],
				"timestamp": {"$gt": 1634245200000}}
		data_entries = list(marketdata_collection.find(find))
		print("Amount old data that needs update:", len(data_entries))

		operations = []
		for item in data_entries:
			eggPrice = self.get_egg_price(item)
			if eggPrice != 0:
				if not item["eggSell"]:
					operations.append(
						UpdateOne({'_id': item['_id']}, {
							'$set': {'normalizedPrice': round(item["amount"] / eggPrice),
									 'normalizedPriceWaves': item["amount"]}})
					)
				else:
					operations.append(
						UpdateOne({'_id': item['_id']}, {
							'$set': {'normalizedPrice': item["amount"],
									 'normalizedPriceWaves': item["amount"] * eggPrice}})
					)
				if len(operations) > 50:
					marketdata_collection.bulk_write(operations, ordered=False)
					print("Marketdata collection updated with " + str(len(operations)) + " items.")
					operations = []

		if len(operations) > 0:
			marketdata_collection.bulk_write(operations, ordered=False)
			print("Marketdata final collection updated with " + str(len(operations)) + " items.")

		else:
			print("Marketdata update operations seems empty!")

	def get_egg_price(self, val):
		egg_price = self.find_egg_price_timestamp(val["timestamp"])
		if egg_price != 0:
			return egg_price
		else:
			return 0

	def find_egg_price_timestamp(self, timestamp):
		egg_price_collection = self.db_client.get_historical_egg_prices()

		find = {"end": {"$gte": timestamp}, "start": {"$lt": timestamp}}
		cursor = list(egg_price_collection.find(find).limit(1))
		if cursor:
			return cursor[0]["median_price"]
		else:
			return 0

	def add_normalized_price(self, data):
		print("Start normalize data")
		for idx, val in enumerate(data):
			print(val)
			eggPrice = self.get_egg_price(val)
			if val['eggSell']:
				val['normalizedPrice'] = val["amount"]
				if eggPrice != 0:
					val['normalizedPriceWaves'] = val["amount"] * eggPrice
			else:
				if eggPrice != 0:
					val['normalizedPrice'] = round(val["amount"] / eggPrice)
				val['normalizedPriceWaves'] = val["amount"]
			data[idx] = val
		return data

	@cache.cached(timeout=600, query_string=True)
	def market_result_list(self, rarities, genes, canbreed, achievement, with_trades=False, size=20):
		print("Creating uncached results")
		result = []
		for i in range(len(rarities)):
			try:
				extinct = False
				genes_one = genes[i] if len(genes) > i else ""
				breed_one = (0 if int(canbreed[i]) == 1 else 1) if len(canbreed) > i else 0
				achievement_one = bool(strtobool(achievement[i])) if len(achievement) > i else False
				if any(s in genes_one for s in self.finished_gens):
					extinct = True
				result.append(
					self.get_market_data(int(float(rarities[i])), breed_one, achievement_one, extinct, "W" in genes_one,
										 with_trades, size=size)
				)
			except Exception as e:
				print(e)
				print(i, rarities, canbreed, achievement, genes)
				result.append(
					{"marketPrice": int(0), "lastTrades": []}
				)
				traceback.print_exc()
		return result

	@cache.cached(timeout=600, query_string=True)
	def get_market_data_normal(self, rarity, children, achievement=False, has_extinct_genes=False, with_trades=False,
							   size=20):
		marketdata_collection = self.db_client.get_marketdata_collection()
		detailed_fair_price = self.calculate_fair_price(marketdata_collection, rarity, children, achievement,
														has_extinct_genes, all_ducks=False, size=size)

		if achievement or has_extinct_genes:
			base_fair_price = self.calculate_fair_price(marketdata_collection, rarity, children, all_ducks=True,
														size=size)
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

	@cache.cached(timeout=600, query_string=True)
	def get_market_data(self, rarity, children, achievement=False, has_extinct_genes=False, jackpot=False,
						with_trades=False,
						size=20):
		if jackpot:
			print("get jackpot data")
			return self.get_market_data_jackpot(with_trades)
		else:
			return self.get_market_data_normal(rarity, children, achievement, has_extinct_genes, with_trades, size)

	@cache.cached(timeout=600, query_string=True)
	def get_market_data_jackpot(self, with_trades=False):
		marketdata_collection = self.db_client.get_marketdata_collection()
		detailed_fair_price = self.calculate_fair_price_jackpot(marketdata_collection)
		if with_trades:
			last_trades = [{"timestamp": n["timestamp"], "amount": int(n["normalizedPriceWaves"])} for n in
						   detailed_fair_price[1]]
			return {"marketPrice": int(detailed_fair_price[0]), "lastTrades": last_trades}

		return {"marketPrice": int(detailed_fair_price[0])}

	@cache.cached(timeout=600, query_string=True)
	def calculate_fair_price_jackpot(self, marketdata_collection):
		find = {
			"normalizedPriceWaves": {"$gt": 0},
			"duckName": {'$regex': '^DUCK-.*W.*-JU'}

		}
		li = self.get_market_from_database(marketdata_collection, find)
		fair_price = statistics.median([n["normalizedPriceWaves"] for n in li[:20]])
		return (fair_price, li)

	@cache.cached(timeout=600, query_string=True)
	def calculate_fair_price_items(self, marketdata_collection, item="ART-*?"):
		find = {
			"duckName": {'$regex': item}

		}
		li = self.get_market_from_database(marketdata_collection, find)
		if len(li) == 0:
			fair_price = 10_0000_0000
		else:
			fair_price = statistics.median([n["normalizedPriceWaves"] for n in li[:20]])
		return (fair_price, li)

	@cache.cached(timeout=600, query_string=True)
	def calculate_fair_price(self, marketdata_collection, rarity, children, achievement=False, has_extinct_genes=False,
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
				for gen in self.finished_gens:
					regex += gen + "|"
				regex = regex[:-1]
				find["duckName"] = {'$regex': '^DUCK-.*(' + regex + ').*-.*'}
			else:
				unfinished_gens = [i for i in self.gens if i not in self.finished_gens]
				regex = ""
				for gen in unfinished_gens:
					regex += gen + "|"
				regex = regex[:-1]
				find["duckName"] = {'$regex': '^DUCK-.*(' + regex + ').*-.*'}
		li = self.get_market_from_database(marketdata_collection, find)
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

	@cache.cached(timeout=600, query_string=True)
	def get_market_from_database(self, marketdata_collection=None, find=None, sort=None):
		if sort is None:
			sort = [("timestamp", -1)]
		print("Get uncached marketdata")
		if marketdata_collection is None:
			marketdata_collection = self.db_client.get_marketdata_collection()
		if find is None:
			find = {}
		return list(marketdata_collection.find(find).sort(sort))

	@cache.cached(timeout=600, query_string=True)
	def get_market_data_artefact(self, item, with_trades=True):
		marketdata_collection = self.db_client.get_marketdata_collection()
		detailed_fair_price = self.calculate_fair_price_items(marketdata_collection, item)
		if with_trades:
			last_trades = [{"timestamp": n["timestamp"], "amount": int(n["normalizedPriceWaves"])} for n in
						   detailed_fair_price[1]]
			return {"marketPrice": int(detailed_fair_price[0]), "lastTrades": last_trades}

		return {"marketPrice": int(detailed_fair_price[0])}
