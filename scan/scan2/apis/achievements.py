from flask import request
from flask_restx import Resource, Namespace

from scan2.parser.achievementparser import AchievementParser
from scan2.tools.ext import cache

API = Namespace("Achievement data", "Endpoints to query achievement data", path='/')


class achievementApi(Resource):
	def __init__(self, *args, **kwargs):
		super().__init__(*args, **kwargs)
		self.parser: AchievementParser = kwargs['parser']

	def __repr__(self):
		return self.__class__.__name__ + request.base_url

	@cache.memoize(timeout=600)
	def achievements(self, args):
		print(request.base_url)
		""" Method to load achievements and numbers from ducks """
		data = self.parser.nfts
		s = args.get("ids", "")
		if s == "":
			return data

		li = s.split(",")
		new_ducks_dic = {}
		for n in li:
			new_ducks_dic[n] = data.get(n, {})
		return new_ducks_dic

	@cache.cached(timeout=60, query_string=True)
	def get(self):
		return self.achievements(request.args)
