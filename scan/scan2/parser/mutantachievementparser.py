from scan2.parser.achievementparser import AchievementParser
from scan2.tools.typeenum import NftType


class MutantAchievementParser(AchievementParser):

	def __init__(self, nft_type: NftType, prefix: str, bred_gens, item_gens, finished_gens, colors, url_for: str):
		AchievementParser.__init__(self, nft_type, prefix, bred_gens, item_gens, finished_gens, colors, url_for)

	def parse(self):
		specialDaysList = [
		]

		super().parse()
		print(self.type, self.prefix, len(self.full_list), __class__.__name__)
		for i in range(len(self.full_list)):
			filteredSpecialDays = filter(lambda specialDay: specialDay['start'] < self.full_list[i]['timestamp'] < specialDay['end'], specialDaysList)
			if filteredSpecialDays != []:
				for specialDay in filteredSpecialDays:
					self.nfts[self.full_list[i]["NFT"]]["a"].append(specialDay['code'])