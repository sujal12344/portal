from math import ceil

from scan2.marketdata.marketdataparser import MarketDataParser
from scan2.parser.achievementparser import AchievementParser, is_totally_different
from scan2.tools.typeenum import NftType


class DuckAchievementParser(AchievementParser):
	"""
	+ pioneer: One of the first 50 genesis ducks its type
	+ lasttrain: One of the last 10 genesis ducks its type
	+ 1000waves: Billionaire Boys Club - Was sold for more than 1000 WAVES or 100 EGG
	+ total100: Anniversary duck (100th, 200th, ...): total
	+ color100: Anniversary duck (100th, 200th, ...): by color
	+ multigen: One of the first 5 ducks with 3-4-5-6-7-8 genes
	+ destroyer: 100% duck destroyer
	+ onestep: One step from Jackpot - a duck right before and after Jackpot
	+ guard: DNA Guard - Didn't convey any genes to its child
	+ first: The first duck ever
	+ genotype1: The first GENOTYPE duck ever
	+ generation1: The first GENERATION duck ever
	+ xmasrage: Duck born on xmas 2021
	+ grownup: Duck raised from baby duck
	+ valentine: Duck born on valentine 2022
	"""

	def __int__(self, nft_type: NftType, prefix: str, bred_gens, item_gens, finished_gens, colors, url_for: str):
		AchievementParser.__init__(self, nft_type, prefix, bred_gens, item_gens, finished_gens, colors, url_for)

	def parse(self):
		specialDaysList = [
			{'name': 'VALENTINE', 'start': 1644796860000, 'end': 1644883140000, 'code': "valentine"}, #PAST VALENTINE
			{'name': 'XMAS', 'start': 1640347200000, 'end': 1640476740000, 'code': "xmasrage"}, #PAST XMAS
			{'name': 'HWEEN', 'start': 1698706801000, 'end': 1698879599000, 'code': "hween23"},
			{'name': 'XMAS' , 'start': 1703419200000, 'end': 1703592000000, 'code': "xmas23"}, #DEC 23
			{'name': 'XMAS' , 'start': 1704542400000, 'end': 1704715200000, 'code': "xmas23"}, #JAN 24
			{'name': 'HWEEN', 'start': 1730329201000, 'end': 1730501999000, 'code': "hween24"}, #OCT 24
			{'name': 'EASTER' , 'start': 1711638000000, 'end': 1712242800000, 'code': "easter24"},
			{'name': 'XMAS' , 'start': 1734991200000, 'end': 1735163999000, 'code': "xmas24"}, #DEC 24
			{'name': 'XMAS' , 'start': 1736114400000, 'end': 1736287199000, 'code': "xmas24"}, #JAN 25 (Orthodox)
			{'name': 'XMAS' , 'start': 1735599660000, 'end': 1735685940000, 'code': "xmas25"}, #DEC 31 2025 (New Year's Eve)
		]

		super().parse()
		for i in range(len(self.full_list)):
			filteredSpecialDays = filter(lambda specialDay: specialDay['start'] < self.full_list[i]['timestamp'] < specialDay['end'], specialDaysList)
			if filteredSpecialDays != []:
				for specialDay in filteredSpecialDays:
					self.nfts[self.full_list[i]["NFT"]]["a"].append(specialDay['code'])

			tsLastDuckBeforeL = 1665569299000

			if "grownUp" in self.full_list[i] and self.full_list[i]["grownUp"] and self.full_list[i][
				'timestamp'] < tsLastDuckBeforeL:
				self.nfts[self.full_list[i]["NFT"]]["a"].append("grownup")

			if "DUCK-W" in self.full_list[i]["duckName"]:
				self.nfts[self.full_list[i - 1]["NFT"]]["a"].append("onestep")
				try:
					self.nfts[self.full_list[i + 1]["NFT"]]["a"].append("onestep")
				except Exception:
					pass

		if len(self.full_list) > 0:
			self.nfts[self.full_list[0]["NFT"]]["a"].append("first")

		for i in range(1, ceil(len(self.full_list) / 100)):
			self.nfts[self.full_list[i * 100 - 1]["NFT"]]["a"].append("total100")

		# self.nfts with artefacts dont need pioneer or genotype1
		for g in self.bred_gens:
			lii = []

			for i in range(len(self.incubator_list)):
				duck = self.incubator_list[i]
				if duck["duckName"][5] == g:
					lii.append(i)

			if len(lii) > 0:
				self.nfts[self.incubator_list[lii[0]]["NFT"]]["a"].append("genotype1")

			for n in lii[:50]:
				self.nfts[self.incubator_list[n]["NFT"]]["a"].append("pioneer")
			if g in self.finished_gens:
				for n in lii[-10:]:
					self.nfts[self.incubator_list[n]["NFT"]]["a"].append("lasttrain")

		for c in self.colors:
			counter = 0
			lii = []
			for i in range(len(self.full_list)):
				duck = self.full_list[i]
				if duck["duckName"][-1] == c:
					counter += 1
					if counter % 100 == 0:
						lii.append(i)
			for n in lii:
				self.nfts[self.full_list[n]["NFT"]]["a"].append("color100")

		genotypes = {}
		for breed in self.breeder_list:
			if is_totally_different(breed["duckName"], breed["parentName1"]):
				self.nfts[breed["parentNFT1"]]["a"].append("guard")
			if "ART-" not in breed["parentName2"] and is_totally_different(breed["duckName"],
																		   breed["parentName2"]):
				self.nfts[breed["parentNFT2"]]["a"].append("guard")
			gen = self.get_genotype(breed["duckName"])
			previous = genotypes.get(gen, 0)
			if previous == 1:
				self.nfts[breed["NFT"]]["a"].append("destroyer")
			genotypes[gen] = previous + 1

		gens_amount = {}
		generations = []
		for i in range(len(self.breeder_list)):
			generation = self.breeder_list[i]["duckName"][-2]

			if generation in self.generations and (not generation in generations):
				self.nfts[self.breeder_list[i]["NFT"]]["a"].append("generation1")
				generations.append(generation)

			amount = self.get_gens_amount(self.breeder_list[i]["duckName"])
			if amount >= 3 and gens_amount.get(amount, 0) < 5:
				gens_amount[amount] = gens_amount.get(amount, 0) + 1
				self.nfts[self.breeder_list[i]["NFT"]]["a"].append("multigen")
		market_data_parser = MarketDataParser()
		waves_amount = 1000 * 10 ** 8
		egg_amount = 100 * 10 ** 8
		find = {"$or": [{"amount": {"$gt": waves_amount}}, {"eggSell": {"$gt": egg_amount}}]}
		for sale in market_data_parser.get_market_from_database(find=find):
			if "DUCK-" in sale["duckName"]:
				if sale["amount"] >= waves_amount:
					self.nfts[sale["NFT"]]["a"].append("1000waves")
				elif sale["eggSell"] and sale["amount"] >= egg_amount:
					self.nfts[sale["NFT"]]["a"].append("1000waves")
		print(self.type, self.prefix, len(self.full_list), len(self.nfts), __class__.__name__)
