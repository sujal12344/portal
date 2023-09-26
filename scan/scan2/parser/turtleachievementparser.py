from scan2.parser.achievementparser import AchievementParser
from scan2.tools.typeenum import NftType


class TurtleAchievementParser(AchievementParser):

	def __int__(self, nft_type: NftType, prefix: str, bred_gens, item_gens, finished_gens, colors, url_for: str):
		AchievementParser.__init__(self, nft_type, prefix, bred_gens, item_gens, finished_gens, colors, url_for)

	def parse(self):
		super().parse()
		print(self.type, self.prefix, len(self.full_list), __class__.__name__)
