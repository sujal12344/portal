import os
from datetime import datetime
from time import time

from flask import jsonify, request

from flask_restful import Resource
from requests import get

from scan2.marketdata.marketdataparser import MarketDataParser
from scan2.parser.achievementparser import AchievementParser
from scan2.parser.duckachievementparser import DuckAchievementParser
from scan2.tools.ext import cache
from scan2.tools.typeenum import NftType


def filter_data_with_start_and_end(data, start_timestamp: float, end_timestamp: float, reverse: bool):
	try:
		try:
			datetime.fromtimestamp(start_timestamp / 1000.0)
		except Exception:
			print('Not a start timestamp ' + str(start_timestamp))
			start_timestamp = 1
	
		try:
			datetime.fromtimestamp(end_timestamp / 1000.0)
		except:
			print('Not a end timestamp ' + str(end_timestamp))
			end_timestamp = time() * 1000
		data = [x for x in data if start_timestamp <= x['timestamp'] <= end_timestamp]
		data.sort(key=lambda x: x['timestamp'], reverse=reverse)
		return data
	except Exception as e:
		print(e)


bredUrl = "breeding"
auctionUrl = "auction"
hatcherUrl = "hatching"
rebirthUrl = "rebirth"
ducklingUrl = "duckling"
bredTrtlUrl = "trtlbreeding"
hatcherTrtlUrl = "trtlhatching"
rebirthTrtlUrl = "trtlrebirth"
urlList = [bredUrl, auctionUrl, hatcherUrl, rebirthUrl, ducklingUrl, bredTrtlUrl, hatcherTrtlUrl, rebirthTrtlUrl]


@cache.memoize(timeout=600)
def get_data(path):
	url_string = os.getenv("DUXPLORER_URL_ARRAY", "https://node2.duxplorer.com,https://duxplorer.com")
	urls = url_string.split(',')
	for url in urls:
		try:
			temp_json = get(url + "/" + path + "/json").json()
			if 'duckData' in temp_json:
				return temp_json.get('duckData')
			elif 'auctionData' in temp_json:
				return temp_json.get('auctionData')
			return temp_json
		except Exception as e:
			print(e)
			continue


class filterApi(Resource):
	def get(self):
		"""
		This endpoint can be filtered based on timestamps
		---
		parameters: 
		- in: query
		  name: start
		  type: string
		  required: false
		- in: query
		  name: end
		  type: string
		  required: false
		responses: 
		  200:
		   description: A filtered timeframe
		"""
		path = request.path.split('/')[-2]
		print(path)
		if path in urlList:
			start_timestamp = request.args.get('start', default=1)
			end_timestamp = request.args.get('end', default=time() * 1000)
			reverse = request.args.get('reverse') == 'true'
			try:
				output = get_data(path)
				data = filter_data_with_start_and_end(output, float(start_timestamp), float(end_timestamp), reverse)
				output = data

			except Exception as e:
				print(e)
				raise Exception(e)

			return jsonify(output)
		else:
			return jsonify({"EROR": "NOT FOUND"})


class genericMarketApi(Resource):
	def __init__(self, **kwargs):
		self.parser: MarketDataParser = kwargs['parser']

	@cache.memoize(timeout=600)
	def market(self):
		""" Function which is triggered in flask app """
		start = time()
		print("/market endpoint called")
		rarities = request.args.get("rarities", "").split(",")
		canbreed = request.args.get("canbreed", "").split(",")
		achievement = request.args.get("achievement", "False").split(",")
		genes = request.args.get("genes", "").split(",")

		result = self.parser.market_result_list(rarities, genes, canbreed, achievement, True)

		end = time()
		print("/market endpoint needed" + str(end - start) + " seconds")
		return jsonify(result)
	
	@cache.memoize(timeout=60)
	def get(self):
		"""
		This endpoint can get the market price estimation from the nft
		---
		parameters: 
		- in: query
		  name: rarities
		  type: string
		  required: true
		- in: query
		  name: canbreed
		  type: string
		  required: false
		- in: query
		  name: achievement
		  type: string
		  required: false
		- in: query
		  name: genes
		  type: string
		  required: false
		responses: 
		  200:
		   description: A list of objects with achievement and number
		"""
		return self.market()


class achievementApi(Resource):
	def __init__(self, **kwargs):
		self.parser: AchievementParser = kwargs['parser']

	@cache.memoize(timeout=60)
	def achievements(self):
		""" Method to load achievements and numbers from ducks """
		data = self.parser.nfts
		s = request.args.get("ids", "")
		if s == "":
			return jsonify(data)

		li = s.split(",")
		new_ducks_dic = {}
		for n in li:
			new_ducks_dic[n] = data.get(n, {})
		return jsonify(new_ducks_dic)

	@cache.memoize(timeout=60)
	def get(self):
		"""
		This endpoint can get the numbers & achievements
		---
		responses: 
		  200:
		   description: A list of objects with achievement and number
		"""
		return self.achievements()
