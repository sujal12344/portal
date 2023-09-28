import os
from datetime import datetime

import pywaves as pw
from flask import request
from flask_restx import Resource, Namespace, fields, reqparse

from scan2.classes import MarketPrice
from scan2.marketdata.marketdataparser import MarketDataParser
from scan2.tools.ext import cache

API = Namespace("Market data", "Endpoints to query market data", path='/')
TRADE_MODEL = API.model(
	"Trade",
	{
		"timestamp": fields.Integer(description="Timestamp of trade"),
		"amount": fields.Integer(description="Price of trade"),
	}
)

MARKET_PRICE_MODEL = API.model(
	"MarketPrice",
	{
		"marketPrice": fields.Integer(description="Calculated marketprice"),
		"lastTrades": fields.List(fields.Nested(TRADE_MODEL))
	}

)
def is_it_true(value):
	return value.lower() == 'true'

parserPrices = reqparse.RequestParser()
parserPrices.add_argument("rarities", required=True, type=int, action="split")
parserPrices.add_argument("canbreed", required=True,  type=is_it_true, action="split")
parserPrices.add_argument("achievement", required=True,  type=is_it_true, action="split")
parserPrices.add_argument("genes", required=True, type=str, action="split")

parserSignatureDucks = reqparse.RequestParser()
parserSignatureDucks.add_argument("rarities", required=True, type=float)
parserSignatureDucks.add_argument("canbreed", required=True,  type=is_it_true)
parserSignatureDucks.add_argument("achievement", required=True,  type=is_it_true)
parserSignatureDucks.add_argument("genes", required=True, type=str)

parserSignatureItem = reqparse.RequestParser()
parserSignatureItem.add_argument("item", type=str, default="ART-*?")

parserSignatureTurtle = reqparse.RequestParser()
parserSignatureTurtle.add_argument("rarities", required=True, type=float)
parserSignatureTurtle.add_argument("canbreed", required=True, type=is_it_true)


class genericMarketApi(Resource):
	def __init__(self, *args, **kwargs):
		super().__init__(*args, **kwargs)
		self.parser: MarketDataParser = kwargs['parser']

	@cache.memoize(timeout=600)
	def market(self, args):
		""" Function which is triggered in flask app """
		print("/market endpoint called")
		rarities = args.get("rarities")
		canbreed = args.get("canbreed")
		achievement = args.get("achievement")
		genes = args.get("genes")

		result = self.parser.market_result_list(rarities, genes, canbreed, achievement, True)

		print("/market endpoint needed")
		return result

	@cache.memoize(timeout=60)
	@API.marshal_list_with(MARKET_PRICE_MODEL)
	@API.expect(parserPrices)
	def get(self):
		return self.market(parserPrices.parse_args())


# class marketPricesApi(Resource):
# 	def __init__(self, *args, **kwargs):
# 		super().__init__(*args, **kwargs)
# 		self.parser: MarketDataParser = kwargs['parser']
# 
# 	@cache.memoize(timeout=600)
# 	def market_prices(self, args):
# 		""" Function which is triggered in flask app """
# 		rarities = args.get("rarities")
# 		canbreed = args.get("canbreed")
# 		achievement = args.get("achievement")
# 		genes = args.get("genes")
# 
# 		result = self.parser.market_result_list(rarities, genes, canbreed, achievement)
# 		print("/market prices endpoint needed")
# 
# 		return result
# 
# 	@cache.memoize(timeout=60)
# 	@API.marshal_list_with(MARKET_PRICE_MODEL)
# 	@API.expect(parserPrices)
# 	@API.deprecated
# 	def get(self):
# 		return self.market_prices(parserPrices.parse_args())


class ducksMarketPricesSignatureApi(Resource):
	def __init__(self, *args, **kwargs):
		super().__init__(*args, **kwargs)
		self.parser: MarketDataParser = kwargs['parser']

	@cache.memoize(timeout=600)
	def market_signature(self, args):
		ts = int(round(datetime.timestamp(datetime.now()) * 1000))
		GAME_TRANSFER_SEED = os.environ['GAME_TRANSFER_SEED']
		acc = pw.Address(seed=GAME_TRANSFER_SEED)

		print("/market endpoint called")
		rarity = int(args.get("rarities"))
		can_breed = args.get("canbreed")
		achievement = args.get("achievement")
		genes = request.args.get("genes")

		resultMarketPrice: MarketPrice = \
			self.parser.market_result_list([rarity], [genes], [can_breed], [achievement], True,
										   size=10)[0]

		data_to_sign = {"rarity": rarity, "canbreed": can_breed, "achievement": achievement, "genes": genes,
						"price": resultMarketPrice.marketPrice, "timestamp": ts}
		string = str(rarity) + ";" + str(can_breed).lower() + ";" + str(achievement).lower() + ";" + genes + ";" + str(
			resultMarketPrice.marketPrice) + ";" + str(
			ts)
		tempData = str.encode(string)
		signed_data = pw.crypto.sign(acc.privateKey, tempData)

		result = {"marketPrice": resultMarketPrice.marketPrice, "signature": signed_data, "signData": data_to_sign,
				  "pubKey": acc.publicKey, "signDataString": string}

		print("/market endpoint needed")
		return result

	@cache.memoize(timeout=60)
	@API.expect(parserSignatureDucks)
	def get(self):
		return self.market_signature(parserSignatureDucks.parse_args())


class itemsMarketPricesSignatureApi(Resource):
	def __init__(self, *args, **kwargs):
		super().__init__(*args, **kwargs)
		self.parser: MarketDataParser = kwargs['parser']

	@cache.memoize(timeout=600)
	def market_items_signature(self, args):
		""" Function which is triggered in flask app """
		ts = int(round(datetime.timestamp(datetime.now()) * 1000))
		GAME_TRANSFER_SEED = os.environ['GAME_TRANSFER_SEED']
		acc = pw.Address(seed=GAME_TRANSFER_SEED)

		item = args.get("item")

		resultMarketPrice: MarketPrice = self.parser.get_market_data_artefact(item)
		dataToSign = {"item": item, "price": resultMarketPrice.marketPrice, "timestamp": ts}
		string = item + ";" + str(resultMarketPrice.marketPrice) + ";" + str(ts)
		tempData = str.encode(string)
		signedData = pw.crypto.sign(acc.privateKey, tempData)

		result = {"marketPrice": resultMarketPrice.marketPrice, "signature": signedData, "signData": dataToSign,
				  "pubKey": acc.publicKey, "signDataString": string}

		return result

	@cache.memoize(timeout=60)
	@API.expect(parserSignatureItem)
	def get(self):
		return self.market_items_signature(parserSignatureItem.parse_args())


class turtleMarketPricesSignatureApi(Resource):
	def __init__(self, *args, **kwargs):
		super().__init__(*args, **kwargs)
		self.parser: MarketDataParser = kwargs['parser']

	@cache.memoize(timeout=600)
	def market_turtles_signature(self, args):
		ts = int(round(datetime.timestamp(datetime.now()) * 1000))
		GAME_TRANSFER_SEED = os.environ['GAME_TRANSFER_SEED']
		acc = pw.Address(seed=GAME_TRANSFER_SEED)

		rarity = int(args.get("rarities"))
		canbreed = args.get("canbreed")

		resultMarketPrice: MarketPrice = self.parser.get_market_data_turtles(rarity, canbreed)
		dataToSign = {"rarity": rarity, "canbreed": canbreed, "price": resultMarketPrice.marketPrice, "timestamp": ts}
		string = str(rarity) + ";" + str(canbreed).lower() + ";" + str(resultMarketPrice.marketPrice) + ";" + str(ts)
		tempData = str.encode(string)
		signedData = pw.crypto.sign(acc.privateKey, tempData)

		result = {"marketPrice": resultMarketPrice.marketPrice, "signature": signedData, "signData": dataToSign,
				  "pubKey": acc.publicKey, "signDataString": string}

		return result

	@cache.memoize(timeout=60)
	@API.expect(parserSignatureTurtle)
	def get(self):
		return self.market_turtles_signature(parserSignatureTurtle.parse_args())
