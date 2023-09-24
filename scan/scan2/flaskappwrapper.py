import os

from flask import Flask

from scan2.api_endpoints import urlList, filterApi, achievementApi, genericMarketApi
from scan2.marketdata.marketdataparser import MarketDataParser
from scan2.parser.duckachievementparser import DuckAchievementParser
from scan2.parser.turtleachievementparser import TurtleAchievementParser
from scan2.tools.ext import cache
from flask_restful import Api
from flasgger import Swagger

from scan2.tools.typeenum import NftType

swagger_config = {
	"headers": [
	],
	"specs": [
		{
			"endpoint": 'apispec_1',
			"route": '/apispec_1.json',
			"rule_filter": lambda rule: True,  # all in
			"model_filter": lambda tag: True,  # all in
		}
	],
	"static_url_path": "/flasgger_static",
	# "static_folder": "static",  # must be set by user
	"swagger_ui": True,
	# "url_prefix": "/api/v0"
}
template = dict(info={
	'title': 'Ducks & Turtles info API',
	'version': '0',
	'description': 'Ducks & Turtles achievement API',
	'termsOfService': '/there_is_no_tos'
})


class FlaskAppWrapper(object):

	def __init__(self, app, **configs):
		self.app: Flask = app
		self.configs(**configs)
		self.api = Api(self.app)
		self.root = os.getenv("BASE_PATH", "http://localhost:5001/")
		self.duck_achievement_parser = DuckAchievementParser(NftType.DUCK, '',
															 ["A", "B", "C", "D", "E", "F", "G", "H", "I", "K", "L",
															  "M", "N", "O"],
															 ["S", "T"],
															 ["A", "B", "C", "D", "E", "F", "G", "H", "I", "K"],
															 ["R", "G", "B", "Y"], self.root)
		self.turtle_achievement_parser = TurtleAchievementParser(NftType.TURTLE, 'trtl', ["A", "B", "C", "D"], [], [],
																 ["R", "G", "S", "D"], self.root)
		self.marketdata_parser = MarketDataParser()

	def configs(self, **configs):
		for config, value in configs:
			self.app.config[config.upper()] = value

	def add_endpoint(self, endpoint=None, endpoint_name=None, handler=None, methods=['GET'], *args, **kwargs):
		self.app.add_url_rule(endpoint, endpoint_name, handler, methods=methods, *args, **kwargs)

	def add_api_endpoints(self):
		for item in urlList:
			self.api.add_resource(filterApi, '/' + item + '/', endpoint=item)
		self.api.add_resource(achievementApi, '/achievements', endpoint='achievements',
							  resource_class_kwargs={'parser': self.duck_achievement_parser})
		self.api.add_resource(achievementApi, '/trtl/achievements', endpoint='/trtl/achievements',
							  resource_class_kwargs={'parser': self.turtle_achievement_parser})
		self.api.add_resource(genericMarketApi,'/market',endpoint='market',
							  resource_class_kwargs={'parser': self.marketdata_parser})

	def register_extensions(self):
		cache.init_app(self.app, config={
			'CACHE_TYPE': 'FileSystemCache',
			'CACHE_DIR': 'cache'})
		Swagger(self.app, template=template, config=swagger_config)

	def run(self, **kwargs):
		return self.app
