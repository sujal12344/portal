import { model, Schema } from 'mongoose';

export enum RentalDuckStatus {
    RENTED = 'RENTED',
    IDLE = 'IDLE',
}

export interface RentalDucks {
    duckId: string;
    issueHeight: number;
    owner: string;
    rewardRatio: number;
    lockDuration: number;
    lockedAt: Date;
    putForRentTxId: string;
    eggProduction: number;
    totalCapacity: number;
    dailyLimit: number;
    rarity: number;
    huntPower: number;

    status: RentalDuckStatus;
    rentedBy: string;
    rentedAt: Date;
    deposit: number;
}

const { Types } = Schema;

const rentalDucksSchema = new Schema<RentalDucks>({
    duckId: { type: Types.String, index: true, unique: true },
    issueHeight: Schema.Types.Number,
    owner: { type: Schema.Types.String, index: true },
    rewardRatio: { type: Schema.Types.Number, index: true },
    lockDuration: { type: Schema.Types.Number, index: true },
    lockedAt: { type: Schema.Types.Date, index: true },
    putForRentTxId: Schema.Types.String,

    eggProduction: { type: Schema.Types.Number, index: true },
    totalCapacity: { type: Schema.Types.Number, index: true },
    dailyLimit: { type: Schema.Types.Number, index: true },
    rarity: { type: Schema.Types.Number },
    huntPower: { type: Schema.Types.Number },

    status: {
        type: Schema.Types.String,
        index: true,
        enum: Object.keys(RentalDuckStatus),
        default: RentalDuckStatus.IDLE,
    },
    rentedBy: { type: Schema.Types.String, index: true },
    deposit: { type: Schema.Types.Number },
    rentedAt: { type: Schema.Types.Date },
});

const RentalDucksModel = model<RentalDucks>('rentalDucks', rentalDucksSchema, 'rental-ducks');

export default RentalDucksModel;
