import { model, Schema } from 'mongoose';

export interface FelineConnection {
    animalId: string;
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

const felineConnectionSchema = new Schema<FelineConnection>({
    animalId: { type: Schema.Types.String, index: true },
    assetId: { type: Schema.Types.String, index: true },
    type: { type: Schema.Types.String, index: true },
    boostValue: { type: Schema.Types.Number, index: true },
    connectedAt: { type: Schema.Types.Date },
});
felineConnectionSchema.index({ animalId: 1, assetId: 1 }, { unique: true });

const FelineConnectionModel = model<FelineConnection>('FelineConnection', felineConnectionSchema, 'feline-connections');

export default FelineConnectionModel;
