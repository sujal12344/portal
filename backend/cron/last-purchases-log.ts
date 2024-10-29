import axios from 'axios';
import { Schema } from 'mongoose';

import { log } from '$shared/services/log';

import { DUXPLORER_URL } from '../constants';
import { cacheMongoose } from '../models/mongo';
import pricesBalanceService from '../services/Prices&BalanceService';

const collection = process.env.PAYMENTLOG_COLLECTION || 'last-purchases-log';

interface ILastPurchasesLog {
    date: string;
    timestamp: number;
    NFT: string;
    duckPrice: number;
    priceInUsd: number;
    eggSell: boolean;
    duckName: string;
}

const LastPurchasesLogSchema = new Schema<ILastPurchasesLog>(
    {
        date: { type: String },
        timestamp: { type: Number },
        duckPrice: { type: Number },
        priceInUsd: { type: Number },
        eggSell: { type: Boolean },
        duckName: { type: String },
    },
    { strict: false },
);

const lastPurchasesLogModel = cacheMongoose.model(collection, LastPurchasesLogSchema);

export const loadLastPurchasesLog = async (): Promise<void> => {
    const wavesPrice = await pricesBalanceService.getWavesPrice();
    const eggPrice = await pricesBalanceService.getEggPrice();
    log(`EGG PRICE IS ${eggPrice}`);
    const sales =
        (await axios.get(`${DUXPLORER_URL}/auction/json`)).data.auctionData
            ?.sort((a, b) => b.timestamp - a.timestamp)
            .filter((d) => d.duckName.includes('DUCK-'))
            .slice(0, 100)
            .map((duckSale) => {
                const currencyPrice = duckSale.eggSell ? eggPrice : wavesPrice;
                return {
                    ...duckSale,
                    duckPrice: duckSale.amount,
                    priceInUsd: currencyPrice * (duckSale.amount / 1e8),
                };
            }) ?? [];

    await lastPurchasesLogModel.deleteMany({});
    await lastPurchasesLogModel.insertMany(sales);
};

export default lastPurchasesLogModel;
