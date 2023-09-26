import os

from pymongo import MongoClient


class DatabaseClient:
	def __init__(self):
		self.mongoConnection = os.environ.get("MONGO_URI", "mongodb://root:example@localhost:27017/?authSource=admin")
		self.database = os.environ.get("DATABASE", "cache")

	def get_historical_egg_prices(self):
		client = MongoClient(self.mongoConnection)
		db = client[self.database]
		return db["eggprice"]

	def get_marketdata_collection(self):
		client = MongoClient(self.mongoConnection)
		db = client[self.database]
		return db["marketdata"]

	def get_egg_price(self, val):
		egg_price = self.find_egg_price_timestamp(val["timestamp"])
		if egg_price != 0:
			return egg_price
		else:
			return 0

	def find_egg_price_timestamp(self, timestamp):
		egg_price_collection = self.get_historical_egg_prices()

		find = {"end": {"$gte": timestamp}, "start": {"$lt": timestamp}}
		cursor = list(egg_price_collection.find(find).limit(1))
		if cursor:
			return cursor[0]["median_price"]
		else:
			return 0
