import { model, Schema } from 'mongoose';

export interface FelineConnection {
    felineId: string;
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
    connectedAt: Date;
}

const felineConnectionSchema = new Schema<FelineConnection>({
    felineId: { type: Schema.Types.String, index: true },
    assetId: { type: Schema.Types.String, index: true },
    type: { type: Schema.Types.String, index: true },
    connectedAt: { type: Schema.Types.Date },
});
felineConnectionSchema.index({ felineId: 1, assetId: 1 }, { unique: true });

const FelineConnectionModel = model<FelineConnection>('FelineConnection', felineConnectionSchema, 'feline-connections');

export default FelineConnectionModel;
