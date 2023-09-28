import os
import statistics
import threading
import traceback
from typing import List

from pymongo import UpdateOne
from requests import get

from scan2.classes import AuctionNft, MarketPrice, Trade
from scan2.marketdata.databaseclient import DatabaseClient
from scan2.tools.ext import cache


class MarketDataParser:
	def __repr__(self):
		return "%s(%s)" % self.__class__.__name__
	
	def __init__(self):
		self.node = os.environ.get("NODE_URL", "https://cluster.node.turtlenetwork.eu")
		self.db_client = DatabaseClient()
		self.finished_gens = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "K"]
		self.unfinished_gens = ["L", "M", "N", "O", "S", "T", "Z"]
		self.gens = self.finished_gens + self.unfinished_gens
		self.marketdata_collection = self.db_client.get_marketdata_collection()

	def parse(self):
		"""
		Parses the marketdata from duxplorer and put it in the database.
		:return: Nothing
		"""
		print('Start market parsing in thread: ' + str(threading.get_native_id()))
		data_entries = self.marketdata_collection.estimated_document_count()
		try:
			self.update_old_data()
			if data_entries == 0:
				print("Start initial marketplace sync")
				data = self.parse_market()
				data = self.add_normalized_price(data)
				self.marketdata_collection.insert_many(data)
				print("Finish initial sync")
			else:
				print("Continue marketplace sync!")
				sort = [("timestamp", -1)]
				last_item = self.marketdata_collection.find().sort(sort).limit(1)
				record = next(last_item, None)
				data = self.parse_market(record["timestamp"])
				data.pop(0)
				if len(data) != 0:
					data = self.add_normalized_price(data)
					self.marketdata_collection.insert_many(data)
			print("Database synced")
		except Exception as e:
			print(e)
			print(traceback.format_exc())
			print("Database synced failed")

	def parse_market(self, start=0) -> List[AuctionNft]:
		"""
		Gets data from the market endpoint from duxplorer
		:param start: first timestamp to start query from
		:return: json list of type AuctionNft
		"""
		try:
			root = os.getenv("BASE_PATH", "http://localhost:5000/")
			return get(root + "auction?start=" + str(start)).json()
		except Exception:
			print("parse market failed!")

	def update_old_data(self):

		find = {"$or": [{"normalizedPrice": {"$not": {"$gt": 0}}}, {"normalizedPriceWaves": {"$not": {"$gt": 0}}}],
				"timestamp": {"$gt": 1634245200000}}
		data_entries = list(self.marketdata_collection.find(find))
		print("Amount old data that needs update:", len(data_entries))

		operations = []
		for item in data_entries:
			egg_price = self.db_client.get_egg_price(item)
			if egg_price != 0:
				if not item["eggSell"]:
					operations.append(
						UpdateOne({'_id': item['_id']}, {
							'$set': {'normalizedPrice': round(item["amount"] / egg_price),
									 'normalizedPriceWaves': item["amount"]}})
					)
				else:
					operations.append(
						UpdateOne({'_id': item['_id']}, {
							'$set': {'normalizedPrice': item["amount"],
									 'normalizedPriceWaves': item["amount"] * egg_price}})
					)
				if len(operations) > 50:
					self.marketdata_collection.bulk_write(operations, ordered=False)
					print("Marketdata collection updated with " + str(len(operations)) + " items.")
					operations = []

		if len(operations) > 0:
			self.marketdata_collection.bulk_write(operations, ordered=False)
			print("Marketdata final collection updated with " + str(len(operations)) + " items.")

		else:
			print("Marketdata update operations seems empty!")

	def add_normalized_price(self, data):
		print("Start normalize data")
		print(len(data))
		for idx, val in enumerate(data):
			print(idx)
			egg_price = self.db_client.get_egg_price(val)
			if val['eggSell']:
				val['normalizedPrice'] = val["amount"]
				if egg_price != 0:
					val['normalizedPriceWaves'] = val["amount"] * egg_price
			else:
				if egg_price != 0:
					val['normalizedPrice'] = round(val["amount"] / egg_price)
				val['normalizedPriceWaves'] = val["amount"]
			data[idx] = val
		return data

	@cache.memoize(timeout=600)
	def market_result_list(self, rarities: List[int], genes: List[str], canbreed: List[bool], achievement: List[bool],
						   with_trades: bool = False, size=20) -> List[MarketPrice]:
		print("Creating uncached results")
		result = []
		for i in range(len(rarities)):
			try:
				extinct = False
				genes_one = genes[i] if len(genes) > i else ""
				breed_one = (0 if int(canbreed[i]) == 1 else 1) if len(canbreed) > i else 0
				achievement_one = achievement[i] if len(achievement) > i else False
				if any(s in genes_one for s in self.finished_gens):
					extinct = True
				result.append(
					self.get_market_data(rarities[i], breed_one, achievement_one, extinct, "W" in genes_one,
										 with_trades, size=size)
				)
			except Exception as e:
				print(e)
				print(i, rarities, canbreed, achievement, genes)
				result.append(
					MarketPrice(int(0), [])
				)
				traceback.print_exc()
		return result

	@cache.memoize(timeout=600)
	def get_market_data_normal(self, rarity: int, children: int, achievement: bool = False,
							   has_extinct_genes: bool = False, with_trades: bool = False,
							   size: int = 20) -> MarketPrice:
		print('get_market_data_normal')
		last_trades = []
		detailed_fair_price = self.calculate_fair_price(rarity, children, achievement,
														has_extinct_genes, all_ducks=False, size=size)

		if (achievement or has_extinct_genes) and len(detailed_fair_price[1]) <= 3:
			base_fair_price = self.calculate_fair_price(rarity, children, all_ducks=True,
														size=size)
			if len(base_fair_price[1]) > 3 or base_fair_price[0] > detailed_fair_price[0]:

				if with_trades:
					last_trades = [Trade(n["timestamp"], int(n["normalizedPriceWaves"])) for n in
								   base_fair_price[1]]
				return MarketPrice(int(base_fair_price[0]), last_trades)

		if with_trades:
			last_trades = [Trade(n["timestamp"], int(n["normalizedPriceWaves"])) for n in
						   detailed_fair_price[1]]

		return MarketPrice(int(detailed_fair_price[0]), last_trades)

	@cache.memoize(timeout=600)
	def get_market_data(self, rarity: int, children: int, achievement: bool = False, has_extinct_genes: bool = False,
						jackpot: bool = False,
						with_trades: bool = False,
						size: int = 20) -> MarketPrice:
		print('get market data')
		if jackpot:
			print("get jackpot data")
			return self.get_market_data_jackpot(with_trades)
		else:
			return self.get_market_data_normal(rarity, children, achievement, has_extinct_genes, with_trades, size)

	@cache.memoize(timeout=600)
	def get_market_data_jackpot(self, with_trades=False) -> MarketPrice:
		"""
		Get jackpot data from the database.
		:param with_trades: True for more detailed info, default false
		:return: Object containing marketPrice
		"""

		detailed_fair_price = self.calculate_fair_price_jackpot()
		if with_trades:
			last_trades = [Trade(n["timestamp"], int(n["normalizedPriceWaves"])) for n in
						   detailed_fair_price[1]]
			return MarketPrice(int(detailed_fair_price[0]), last_trades)

		return MarketPrice(int(detailed_fair_price[0]), [])

	@cache.memoize(timeout=600)
	def calculate_fair_price_jackpot(self):
		"""
		Calculate the median price for a jackpot, take the 20 last trades that happened
		:return: fairprice, li with database entries
		"""
		limit = 20
		find = {
			"normalizedPriceWaves": {"$gt": 0},
			"duckName": {'$regex': '^DUCK-.*W.*-JU'}

		}
		li = self.get_market_from_database(find, None, limit + 5)
		fair_price = statistics.median([n["normalizedPriceWaves"] for n in li[:limit]])
		return fair_price, li

	@cache.memoize(timeout=600)
	def calculate_fair_price_items(self, item="ART-*?"):
		limit = 20
		find = {
			"duckName": {'$regex': item}

		}
		li = self.get_market_from_database(find, None, limit + 5)
		if len(li) == 0:
			fair_price = 10_0000_0000
		else:
			fair_price = statistics.median([n["normalizedPriceWaves"] for n in li[:limit]])
		return fair_price, li

	@cache.memoize(timeout=600)
	def calculate_fair_price_turtles(self, rarity, children, item="TRTL-*?"):
		limit = 20
		find = {
			"duckName": {'$regex': item},
			"hasChildren": children,
			"normalizedPriceWaves": {"$gt": 0},
			"rarity": { "$gt" :  rarity-2, "$lt" : rarity+2} 

		}
		li = self.get_market_from_database(find, None, limit + 5)
		if len(li) == 0:
			fair_price = 50_0000_0000
		else:
			fair_price = statistics.median([n["normalizedPriceWaves"] for n in li[:limit]])
		return fair_price, li

	@cache.memoize(timeout=600)
	def calculate_fair_price(self, rarity, children, achievement=False, has_extinct_genes=False,
							 all_ducks=True, size=20) -> (int, list):
		print('calculate fair price')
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
				regex = ""
				for gen in self.unfinished_gens:
					regex += gen + "|"
				regex = regex[:-1]
				find["duckName"] = {'$regex': '^DUCK-.*(' + regex + ').*-.*'}
		li = self.get_market_from_database(find)
		list_remove_jackpot = []
		for n in li:
			if "DUCK-W" not in n["duckName"]:
				list_remove_jackpot.append(n)

		new_list = []
		for n in list_remove_jackpot:
			if (rarity + 5) > n["rarity"] > (rarity - 5):
				new_list.append(n)
			if len(new_list) == size:
				break

		if len(new_list) == 0:
			fair_price = 0
		else:
			fair_price = statistics.median_high([n["normalizedPriceWaves"] for n in new_list])

		return fair_price, list_remove_jackpot

	@cache.memoize(timeout=600)
	def get_market_from_database(self, find=None, sort: List = None, limit: int = 0):
		if sort is None:
			sort = [("timestamp", -1)]
		print("Get uncached marketdata")
		result = None

		try:
			if find is None:
				if limit != 0:
					result = self.marketdata_collection.find().sort(sort).limit(limit)
				else:
					result = self.marketdata_collection.find().sort(sort)

			if limit != 0:
				result = self.marketdata_collection.find(find).sort(sort).limit(limit)
			else:
				result = self.marketdata_collection.find(find).sort(sort)
			return list(result)
		except Exception:
			print("EXCEPTION", find, sort, limit, result)
			return []

	@cache.memoize(timeout=600)
	def get_market_data_artefact(self, item, with_trades=True) -> MarketPrice:
		last_trades = []
		detailed_fair_price = self.calculate_fair_price_items(item)
		if with_trades:
			last_trades = [Trade(n["timestamp"], int(n["normalizedPriceWaves"])) for n in
						   detailed_fair_price[1]]

		return MarketPrice(int(detailed_fair_price[0]), last_trades)

	@cache.memoize(timeout=600)
	def get_market_data_turtles(self, rarity: int, children: int, with_trades=True) -> MarketPrice:
		last_trades = []
		detailed_fair_price = self.calculate_fair_price_turtles(rarity, children)
		if with_trades:
			last_trades = [Trade(n["timestamp"], int(n["normalizedPriceWaves"])) for n in
						   detailed_fair_price[1]]

		return MarketPrice(int(detailed_fair_price[0]), last_trades)
