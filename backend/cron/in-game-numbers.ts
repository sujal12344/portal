import { Schema } from 'mongoose';
import { cacheMongoose } from '../models/mongo';

const collection = process.env.IN_GAME_NUMBERS || 'in-game-numbers';

interface IInGameNumbers {
    pvpCount: string;
    playersCount: string;
    monthlySales: string;
    EGGToUsdtRate: string;
    collectiveFarmsInvestors: string;
}

const InGameNumbersSchema = new Schema<IInGameNumbers>(
    {
        pvpCount: { type: String },
        playersCount: { type: String },
        monthlySales: { type: String },
        EGGToUsdtRate: { type: String },
        collectiveFarmsInvestors: { type: String },
    },
    { strict: false },
);

const InGameNumbers = cacheMongoose.model(collection, InGameNumbersSchema);

export default InGameNumbers;
