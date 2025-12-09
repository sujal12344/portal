from scan2.parser.achievementparser import AchievementParser
from scan2.tools.typeenum import NftType


class MutantAchievementParser(AchievementParser):

	def __init__(self, nft_type: NftType, prefix: str, bred_gens, item_gens, finished_gens, colors, url_for: str):
		AchievementParser.__init__(self, nft_type, prefix, bred_gens, item_gens, finished_gens, colors, url_for)

	def parse(self):
		specialDaysList = [
			{'name': 'XMAS' , 'start': 1734991200000, 'end': 1735163999000, 'code': "xmas24"}, #DEC 24
			{'name': 'XMAS' , 'start': 1736114400000, 'end': 1736287199000, 'code': "xmas24"}, #JAN 25 (Orthodox)
			{'name': 'XMAS' , 'start': 1735599660000, 'end': 1735685940000, 'code': "xmas25"}, #DEC 31 2025 (New Year's Eve)
		]

		super().parse()
		print(self.type, self.prefix, len(self.full_list), __class__.__name__)
		for i in range(len(self.full_list)):
			filteredSpecialDays = filter(lambda specialDay: specialDay['start'] < self.full_list[i]['timestamp'] < specialDay['end'], specialDaysList)
			if filteredSpecialDays != []:
				for specialDay in filteredSpecialDays:
					self.nfts[self.full_list[i]["NFT"]]["a"].append(specialDay['code'])