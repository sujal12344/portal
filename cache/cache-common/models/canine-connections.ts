import { model, Schema } from 'mongoose';

export interface CanineConnection {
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

const canineConnectionSchema = new Schema<CanineConnection>({
    animalId: { type: Schema.Types.String, index: true },
    assetId: { type: Schema.Types.String, index: true },
    type: { type: Schema.Types.String, index: true },
    boostValue: { type: Schema.Types.Number, index: true },
    connectedAt: { type: Schema.Types.Date },
});
canineConnectionSchema.index({ animalId: 1, assetId: 1 }, { unique: true });

const CanineConnectionModel = model<CanineConnection>('CanineConnection', canineConnectionSchema, 'canine-connections');

export default CanineConnectionModel;
