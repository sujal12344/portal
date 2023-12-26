import pywaves as pw
import os

import requests

seed = os.environ['SEED']
wallets = ['3PQzntjTatSu5sVRbAth3sWjYQBJdbs6q1p']
airdropWallet = pw.Address(seed=seed)

queryList = []
isLastPage = False
url = "https://api.wavesplatform.com/v0/transactions/invoke-script?timeStart=1702645785228&dapp=3PM7TWS85ZupzH1k5wYQa4HPJjEn95j5N7P&function=finishRebirth&sort=desc&limit=100"

while not isLastPage:
	requestRes = requests.get(url)
	if requestRes.status_code == 200:
		data = requestRes.json()
		cursor = data['lastCursor']
		isLastPage = data['isLastPage']
		url = "https://api.wavesplatform.com/v0/transactions/invoke-script?timeStart=1702645785228&dapp=3PM7TWS85ZupzH1k5wYQa4HPJjEn95j5N7P&function=finishRebirth&sort=desc&limit=100&after=" + cursor
		txList = data['data']
		for tx in txList: 
			sender = tx['data']['sender']
			queryList.append(sender)
queryListUnique = list(set(queryList))

print(queryListUnique)
print(len(queryListUnique))
for item in wallets:
	print(airdropWallet.invokeScript("3P5E9xamcWoymiqLx8ZdmR7o4fJSRMGp1WR","issueArtefactIndex", [
		{ "type": "string", "value": "ART-SNW_GLBES" }, { "type": "string", "value": item },{"type": "integer", "value": 0, }
	]))