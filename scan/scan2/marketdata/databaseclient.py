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
