from requests import get
from json import loads, dumps
import math

url = "https://mainnet-htz-fsn1-3.wavesnodes.com"
incubator_address = "3PEktVux2RhchSN63DsDo4b4mz4QqzKSeDv"
breeder_address = "3PDVuU45H7Eh5dmtNbnRNRStGwULA7NY6Hb"


def get_main_data(quantities=False):
    data = loads(get(url+"/addresses/data/"+incubator_address).text)

    result = {
        "incubator_hatching": 0,
        "breeder_hatching": 0,
        "incubator_non_finished_hatching": 0,
        "breeder_non_finished_hatching": 0,
        "total_ducks": 0,
        "last_duck_price": 0,
        "next_500_price": 0,
        "rarities": []
    }
    if quantities:
        result["quantities"] = []

    for n in data:
        if "_status" in n["key"]:
            result["incubator_hatching"] += 1
            if n["value"] == "HATCHING_STARTED":
                result["incubator_non_finished_hatching"] += 1
        if n["key"] == "ducks_amount":
            result["total_ducks"] = n["value"]
        if n["key"] == "ducks_last_price":
            result["last_duck_price"] = n["value"] / 100
        if "_amount" in n["key"] and "stats_" in n["key"]:
            result["rarities"].append({"duck": n["key"].split("_")[1], "rarity": int(((1 / n["value"])**0.5)*100)/100})
            if quantities:
                result["quantities"].append({"duck": n["key"].split("_")[1], "amount": n["value"]})

    result["rarities"].sort(key=lambda x: -x["rarity"])
    result["next_duck_price"] = math.floor(((1 + 0.01 * 1 * (result["total_ducks"]) / 2) ** 0.5) * 100) / 100
    result["next_500_price"] = math.floor(((1 + 0.01 * 1 * (result["total_ducks"]+500) / 2) ** 0.5) * 100) / 100

    data2 = loads(get(url+"/addresses/data/"+breeder_address).text)

    for n in data2:
        if "_status" in n["key"]:
            result["breeder_hatching"] += 1
            if n["value"] == "HATCHING_STARTED":
                result["breeder_non_finished_hatching"] += 1
        if "_amount" in n["key"] and "stats_" in n["key"]:
            result["rarities"].append({"duck": n["key"].split("_")[1], "rarity": int(((1 / n["value"])**0.5)*100)/100})
            if quantities:
                result["quantities"].append({"duck": n["key"].split("_")[1], "amount": n["value"]})

    total_mining_power = 0
    q = {}
    for n in result["quantities"]:
        domain = n["duck"].split("-")[1]
        c = len([i for i in domain if i == "C"])
        b = len([i for i in domain if i == "B"])
        a = len([i for i in domain if i == "A"])
        sub = str(a) + "A" + str(b) + "B" + str(c) + "C" + "-" + n["duck"][-2]
        q[sub] = q.get(sub, 0) + n["amount"]

    for gen in q:
        rarity = int(((1 / q[gen]) ** 0.5) * 100) / 100
        total_mining_power += q[gen] * rarity

    result["rarities"] = q
    result["total_mining_power"] = total_mining_power

    return result


