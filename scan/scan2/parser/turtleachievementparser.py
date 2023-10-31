from scan2.parser.achievementparser import AchievementParser
from scan2.tools.typeenum import NftType


class TurtleAchievementParser(AchievementParser):

	def __int__(self, nft_type: NftType, prefix: str, bred_gens, item_gens, finished_gens, colors, url_for: str):
		AchievementParser.__init__(self, nft_type, prefix, bred_gens, item_gens, finished_gens, colors, url_for)

	def parse(self):
		super().parse()
		print(self.type, self.prefix, len(self.full_list), __class__.__name__)
		for i in range(len(self.full_list)):

			startHWEEN23 = 1698706801000
			endHWEEN23 = 1698879599000
	
			if startHWEEN23 < self.full_list[i]['timestamp'] < endHWEEN23:
				self.nfts[self.full_list[i]["NFT"]]["a"].append("hween23")