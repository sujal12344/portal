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
		return "%s(%s)" % self.__class__.__name__
	@cache.memoize(timeout=60)
	def achievements(self):
		""" Method to load achievements and numbers from ducks """
		data = self.parser.nfts
		s = request.args.get("ids", "")
		if s == "":
			return data

		li = s.split(",")
		new_ducks_dic = {}
		for n in li:
			new_ducks_dic[n] = data.get(n, {})
		return new_ducks_dic

	@cache.memoize(timeout=60)
	def get(self):
		return self.achievements()
