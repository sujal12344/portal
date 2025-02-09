import { model, Schema } from 'mongoose';

export interface DuckConnection {
    duckId: string;
    assetId: string;
    type:
        | 'BACK'
        | 'HEAD'
        | 'HELMET'
        | 'MASK'
        | 'ACCESSORY'
        | 'TOP'
        | 'HOUSE'
        | 'LEFT_WING'
        | 'RIGHT_WING'
        | 'PET'
        | 'TAIL';
    boostValue: number;
    connectedAt: Date;
}

const duckConnectionSchema = new Schema<DuckConnection>({
    duckId: { type: Schema.Types.String, index: true },
    assetId: { type: Schema.Types.String, index: true },
    type: { type: Schema.Types.String, index: true },
    boostValue: { type: Schema.Types.Number, index: true },
    connectedAt: { type: Schema.Types.Date },
});
duckConnectionSchema.index({ duckId: 1, assetId: 1 }, { unique: true });

const DuckConnectionModel = model<DuckConnection>('DuckConnection', duckConnectionSchema, 'duck-connections');

export default DuckConnectionModel;
