import os
import re
from json import loads
from math import ceil

from requests import get

from prices_handler import get_market_from_database

url1 = os.environ.get("DUXPLORER_URL", "https://node2.duxplorer.com")
url2 = os.environ.get("RESERVE_DUXPLORER_URL", "https://duxplorer.com")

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

GENERATIONS = ["H", "I", "K", "L", "M", "N", "O"]
BRED_GENS = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "K", "L", "M", "N", "O"]
ITEM_GENS = ["S", "T"]
GENS =BRED_GENS+ITEM_GENS
FINISHEDGENS = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "K"]
COLORS = ["R", "G", "B", "Y"]


def is_totally_different(s1, s2):
    s1 = s1.split("-")[1]
    s2 = s2.split("-")[1]
    for n in range(len(s1)):
        if s1[n] == s2[n]:
            return False
    return True

def get_genotype(ss):
    gen = ""
    s = ss.split("-")[1]
    for g in (GENS + ["W"]):
        amount = len(re.findall(g, s))
        if amount > 0:
            gen += str(amount) + g
    return gen + "-" + ss[-2]

def get_gens_amount(s):
    s, amount = s.split("-")[1], 0
    for g in GENS:
        if g in s:
            amount += 1
    return amount

def get_breeder(node):
    if node == 1:
        return loads(get(url1 + "/breeding/json").text)["duckData"]
    else:
        return loads(get(url2 + "/breeding/json").text)["duckData"]

def get_incubator(node):
    if node == 1:
        return loads(get(url1 + "/hatching/json").text)["duckData"]
    else:
        return loads(get(url2 + "/hatching/json").text)["duckData"]

def parse(node):
    li1 = get_incubator(node)
    li2 = get_breeder(node)
    li = li1 + li2
    li.sort(key = lambda x: x["timestamp"])
    li1.sort(key = lambda x: x["timestamp"])
    li2.sort(key = lambda x: x["timestamp"])

    ducks = {}  # {"ASSET_ID": {"n": number, "achievements": [ac1, ac2, ...]}
    for i in range(len(li)):
        ducks[li[i]["NFT"]] = {"n": i + 1, "a": []}

    for i in range(len(li)):
        #24th 12:00 gmt
        startXmas = 1640347200000
        #25th 23:59 gmt
        endXmas = 1640476740000

        if startXmas < li[i]['timestamp'] < endXmas:
            ducks[li[i]["NFT"]]["a"].append("xmasrage")

        #14th 00:01 gmt
        startValentine = 1644796860000
        #14th 23:59 gtm
        endValentine = 1644883140000

        tsLastDuckBeforeL  = 1665569299000

        if startValentine < li[i]['timestamp'] < endValentine:
            ducks[li[i]["NFT"]]["a"].append("valentine")

        if "grownUp" in li[i] and li[i]["grownUp"] and li[i]['timestamp'] < tsLastDuckBeforeL:
            ducks[li[i]["NFT"]]["a"].append("grownup")

        if "DUCK-W" in li[i]["duckName"]:
            ducks[li[i - 1]["NFT"]]["a"].append("onestep")
            try:
                ducks[li[i + 1]["NFT"]]["a"].append("onestep")
            except:
                pass


    ducks[li[0]["NFT"]]["a"].append("first")

    for i in range(1, ceil(len(li) / 100)):
        ducks[li[i*100 - 1]["NFT"]]["a"].append("total100")

    #Ducks with artefacts dont need pioneer or genotype1
    for g in BRED_GENS:
        lii = []

        for i in range(len(li1)):
            duck = li1[i]
            if duck["duckName"][5] == g:
                lii.append(i)

        if len(lii) > 0:
            ducks[li1[lii[0]]["NFT"]]["a"].append("genotype1")

        for n in lii[:50]:
            ducks[li1[n]["NFT"]]["a"].append("pioneer")

        if g in FINISHEDGENS:
            for n in lii[-10:]:
                ducks[li1[n]["NFT"]]["a"].append("lasttrain")

    for c in COLORS:
        counter = 0
        lii = []
        for i in range(len(li)):
            duck = li[i]
            if duck["duckName"][-1] == c:
                counter += 1
                if counter % 100 == 0:
                    lii.append(i)
        for n in lii:
            ducks[li[n]["NFT"]]["a"].append("color100")

    genotypes = {}
    for breed in li2:
        if is_totally_different(breed["duckName"], breed["parentName1"]):
            ducks[breed["parentNFT1"]]["a"].append("guard")
        if "ART-" not in breed["parentName2"] and is_totally_different(breed["duckName"], breed["parentName2"]):
            ducks[breed["parentNFT2"]]["a"].append("guard")
        gen = get_genotype(breed["duckName"])
        previous = genotypes.get(gen, 0)
        if previous == 1:
            ducks[breed["NFT"]]["a"].append("destroyer")
        genotypes[gen] = previous + 1


    gens_amount = {}
    generations = []
    for i in range(len(li2)):
        generation = li2[i]["duckName"][-2]

        if generation in GENERATIONS and (not generation in generations):
            ducks[li2[i]["NFT"]]["a"].append("generation1")
            generations.append(generation)

        amount = get_gens_amount(li2[i]["duckName"])
        if amount >= 3 and gens_amount.get(amount, 0) < 5:
            gens_amount[amount] = gens_amount.get(amount, 0) + 1
            ducks[li2[i]["NFT"]]["a"].append("multigen")

    for sale in get_market_from_database():
        if "DUCK-" in sale["duckName"]:
            if sale["amount"] >= 1000 * 10**8:
                ducks[sale["NFT"]]["a"].append("1000waves")
            elif sale["eggSell"] and sale["amount"] >= 100 * 10**8:
                ducks[sale["NFT"]]["a"].append("1000waves")

    return ducks

