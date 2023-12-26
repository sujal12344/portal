import os
from datetime import datetime
from time import time

from flask import request
from flask_restx import Resource, Namespace, reqparse
from requests import get

from scan2.tools.ext import cache

API = Namespace("Default data calls", "Endpoints to query raw duxplorer data", path='/')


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
		print("Unfiltered data",len(data))
		data = [x for x in data if start_timestamp <= x['timestamp'] <= end_timestamp]
		data.sort(key=lambda x: x['timestamp'], reverse=reverse)
		print("Filtered data",len(data))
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

parser = reqparse.RequestParser()
parser.add_argument("start", type=int, default=1)
parser.add_argument("end", type=int, default=int(time() * 1000))
parser.add_argument("reverse", type=bool, default=False)


def get_data(path):
	url_string = os.getenv("DUXPLORER_URL_ARRAY", "https://node2.duxplorer.com")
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
	def __repr__(self):
		return self.__class__.__name__ + request.base_url

	@API.expect(parser)
	@cache.cached(timeout=60, query_string=True)
	def get(self):
		path = request.path.split('/')[-2]
		args = parser.parse_args()
		print(path)
		if path in urlList:
			start_timestamp = args.get('start')
			end_timestamp = args.get('end')
			reverse = args.get('reverse')
			try:
				print(start_timestamp,end_timestamp,reverse,path)
				output = get_data(path)
				data = filter_data_with_start_and_end(output, float(start_timestamp), float(end_timestamp), reverse)
				output = data

			except Exception as e:
				print(e)
				raise Exception(e)

			return output
		else:
			return {"EROR": "NOT FOUND"}
