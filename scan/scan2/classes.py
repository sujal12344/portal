from typing import List


class AuctionNft:
	def __init__(self, NFT, achievements, amount, auctionId, buyType, date, duckName, duckNr, duckRealName, eggSell,
				 hasChildren, rarity, rawAchievements, timestamp):
		self.rawAchievements = rawAchievements
		self.timestamp = timestamp
		self.hasChildren = hasChildren
		self.eggSell = eggSell
		self.duckRealName = duckRealName
		self.duckNr = duckNr
		self.duckName = duckName
		self.buyType = buyType
		self.auctionId = auctionId
		self.amount = amount
		self.achievements = achievements
		self.NFT = NFT
		self.date = date
		self.rarity = rarity


class Trade:
	def __init__(self, timestamp: int, amount: int):
		self.timestamp = timestamp
		self.amount = amount


class MarketPrice:
	def __init__(self, marketPrice: int, lastTrades: List[Trade]):
		self.marketPrice = marketPrice
		self.lastTrades = lastTrades
