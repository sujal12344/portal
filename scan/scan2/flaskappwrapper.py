import os

from flask import Flask
from flask_restx import Api

from scan2.apis.achievements import achievementApi, API as ACHIEVEMENT_NS
from scan2.apis.general import urlList, filterApi, API as DEFAULT_NS
from scan2.apis.market import genericMarketApi, ducksMarketPricesSignatureApi, \
	itemsMarketPricesSignatureApi, turtleMarketPricesSignatureApi, API as MARKET_NS
from scan2.marketdata.eggpriceparser import EggPriceParser
from scan2.marketdata.marketdataparser import MarketDataParser
from scan2.parser.duckachievementparser import DuckAchievementParser
from scan2.parser.turtleachievementparser import TurtleAchievementParser
from scan2.parser.mutantachievementparser import MutantAchievementParser
from scan2.tools.ext import cache
from scan2.tools.typeenum import NftType


class FlaskAppWrapper(object):

	def __init__(self, app, **configs):
		self.app: Flask = app
		self.app.config['RESTX_MASK_SWAGGER'] = False
		self.configs(**configs)
		self.api = Api(self.app)
		self.root = os.getenv("BASE_PATH", "http://localhost:5000/")
		self.duck_achievement_parser = DuckAchievementParser(NftType.DUCK, '',
															 ["A", "B", "C", "D", "E", "F", "G", "H", "I", "K", "L",
															  "M", "N", "O","P","Z"],
															 ["S", "T"],
															 ["A", "B", "C", "D", "E", "F", "G", "H", "I", "K", "L"],
															 ["R", "G", "B", "Y"], self.root)
		self.turtle_achievement_parser = TurtleAchievementParser(NftType.TURTLE, 'trtl', ["A", "B", "C", "D"], [], [], ["R", "G", "S", "D"], self.root)	
		self.mutant_achievement_parser = MutantAchievementParser(NftType.MUTANT, 'mutant', ["A", "B", "C", "D"], [], [],["A", "B", "C", "D","G"], self.root)
		self.marketdata_parser = MarketDataParser()
		self.egg_price_parser = EggPriceParser()

	def configs(self, **configs):
		for config, value in configs:
			self.app.config[config.upper()] = value

	def add_api_endpoints(self):
		for item in urlList:
			DEFAULT_NS.add_resource(filterApi, '/' + item + '/', endpoint=item)
		ACHIEVEMENT_NS.add_resource(achievementApi, '/achievements', endpoint='achievements',
									resource_class_kwargs={'parser': self.duck_achievement_parser})
		
		ACHIEVEMENT_NS.add_resource(achievementApi, '/trtl/achievements', endpoint='/trtl/achievements',
									resource_class_kwargs={'parser': self.turtle_achievement_parser})

		ACHIEVEMENT_NS.add_resource(achievementApi, '/mtnt/achievements', endpoint='/mtnt/achievements',
									resource_class_kwargs={'parser': self.turtle_achievement_parser})

		MARKET_NS.add_resource(genericMarketApi, '/market','/market-prices', endpoint='market',
							   resource_class_kwargs={'parser': self.marketdata_parser})
		
		MARKET_NS.add_resource(ducksMarketPricesSignatureApi, '/market/signature', endpoint='/market/signature',
							   resource_class_kwargs={'parser': self.marketdata_parser})
		
		MARKET_NS.add_resource(itemsMarketPricesSignatureApi, '/market/items/signature',
							   endpoint='/market/items/signature',
							   resource_class_kwargs={'parser': self.marketdata_parser})
		
		MARKET_NS.add_resource(turtleMarketPricesSignatureApi, '/market/turtle/signature',
							   endpoint='/market/turtle/signature',
							   resource_class_kwargs={'parser': self.marketdata_parser})

		self.api.add_namespace(ACHIEVEMENT_NS)
		self.api.add_namespace(MARKET_NS)
		self.api.add_namespace(DEFAULT_NS)

	def register_extensions(self):
		cache.init_app(self.app, config={
			'CACHE_TYPE': 'FileSystemCache',
			'CACHE_DIR': 'cache'})

	def run(self, **kwargs):
		return self.app
