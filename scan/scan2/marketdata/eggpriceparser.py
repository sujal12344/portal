import os
import statistics
import threading
from json import loads
from time import time

from requests import get

from scan2.marketdata.databaseclient import DatabaseClient


class EggPriceParser:
	def __init__(self):
		self.db_client = DatabaseClient()
		self.node = os.environ.get("NODE_URL", "https://cluster.node.turtlenetwork.eu")
		self.swop_egg_pool = "3PNVFWopwCD9CgGXkpYWEY94oQ5XCAEXBmQ"
		self.egg_price_collection = self.db_client.get_historical_egg_prices()

	def parse(self):
		print('Start egg price parsing in thread: ' + str(threading.get_native_id()))
		data_entries = self.egg_price_collection.count_documents({})
		if data_entries == 0:
			print('data entries  is 0')
			first_trade_ever = 1621504800000
			self.get_median_price_for_time(first_trade_ever)
		else:
			last_item = self.egg_price_collection.find().sort([("end", -1)]).limit(1)[0]
			new_start = last_item['end']
			current_time = round(time() * 1000)
			while new_start + 3600000 < current_time:
				self.get_median_price_for_time(new_start)
				new_start += 3600000
				current_time = round(time() * 1000)
				print("Update timestamp starting " + str(new_start))
		print("Egg data synced")

	def get_median_price_for_time(self, start):
		data_endpoint = self.get_swop_data(start)
		useful_data = data_endpoint["data"]
		price_list = []
		for entry in useful_data:
			tx_data = entry["data"]
			price = self.get_price_for_trade(tx_data["id"])
			price_list.append(price)
		if len(price_list) != 0:
			median = statistics.median(price_list)
		else:
			print("Using last known price as median price since no trades")
			sort = [("end", -1)]
			last_item = self.egg_price_collection.find().sort(sort).limit(1)
			record = next(last_item, None)
			if record:
				median = record['median_price']
			else:
				median = 0
		data = {"start": start, "end": start + 3600000, "median_price": median}
		self.egg_price_collection.insert_one(data)

	def get_price_for_trade(self, tx: str):
		result = loads(get(self.node + "/transactions/info/" + tx).text)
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
		elif payment_assetId == "59muEkmqg3qLUkrwSD7L7ZYhVuoDuqkeono4FvDFHv84":
			amount_egg += (payment["amount"] / 1_0000_0000)

		if received_assetId == "JCGDtrVy64cCJ1wCKfCaiNQMnyYwii71TbE5QeAHfxgF":
			amount_egg += (received["amount"] / 100)
		elif received_assetId is None:
			amount_waves += (received["amount"] / 1_0000_0000)
		elif received_assetId == "59muEkmqg3qLUkrwSD7L7ZYhVuoDuqkeono4FvDFHv84":
			amount_egg += (received["amount"] / 1_0000_0000)

		return amount_waves / amount_egg

	def get_swop_data(self, start=1621504800000):
		return loads(
			get("https://api.wavesplatform.com/v0/transactions/invoke-script?timeStart=" + str(
				start) + "&timeEnd=" + str(
				start + 3600000) + "&function=exchange&dapp=" + self.swop_egg_pool + "&sort=asc&limit=100").text)
