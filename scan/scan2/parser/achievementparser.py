import re
from json import loads
from requests import get
from scan2.tools.typeenum import NftType


def is_totally_different(s1, s2):
	s1 = s1.split("-")[1]
	s2 = s2.split("-")[1]
	for n in range(len(s1)):
		if s1[n] == s2[n]:
			return False
	return True


class AchievementParser:

	def __init__(self, type: NftType, prefix: str, bred_gens, item_gens, finished_gens, colors):
		self.type = type
		self.prefix = prefix
		self.bred_gens = bred_gens
		self.item_gens = item_gens
		self.finished_gens = finished_gens
		self.colors = colors
		self.gens = self.bred_gens + self.item_gens
		self.breeder_list = []
		self.incubator_list = []
		self.full_list = []
		self.nfts = {}
		self.urls = ["https://node2.duxplorer.com", "https://duxplorer.com"]
		self.generations = ["H", "I", "K", "L", "M", "N", "O"]

	def parse(self):
		print(f'Parsing metadata from type {self.type}')
		self.breeder_list = self.get_breeder()
		self.incubator_list = self.get_incubator()
		self.full_list = self.breeder_list + self.incubator_list
		self.breeder_list.sort(key=lambda x: x["timestamp"])
		self.incubator_list.sort(key=lambda x: x["timestamp"])
		self.full_list.sort(key=lambda x: x["timestamp"])
		for i in range(len(self.full_list)):
			self.nfts[self.full_list[i]["NFT"]] = {"n": i + 1, "a": []}
		print('parsing done', self.prefix, len(self.nfts), 'test')

	def get_breeder(self):
		for url in self.urls:
			try:
				return loads(get(url + "/" + self.prefix + "breeding/json").text)["duckData"]
			except Exception:
				print()
				continue

	def get_incubator(self):
		for url in self.urls:
			try:
				return loads(get(url + "/" + self.prefix + "hatching/json").text)["duckData"]
			except Exception:
				continue

	def get_genotype(self, ss):
		gen = ""
		s = ss.split("-")[1]
		for g in (self.gens + ["W"]):
			amount = len(re.findall(g, s))
			if amount > 0:
				gen += str(amount) + g
		return gen + "-" + ss[-2]

	def get_gens_amount(self, s):
		s, amount = s.split("-")[1], 0
		for g in self.gens:
			if g in s:
				amount += 1
		return amount
