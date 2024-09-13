import { model, Schema } from 'mongoose';

export interface MutantConnection {
    mutantId: string;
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

const mutantConnectionSchema = new Schema<MutantConnection>({
    mutantId: { type: Schema.Types.String, index: true },
    assetId: { type: Schema.Types.String, index: true },
    type: { type: Schema.Types.String, index: true },
    connectedAt: { type: Schema.Types.Date },
});
mutantConnectionSchema.index({ mutantId: 1, assetId: 1 }, { unique: true });

const MutantConnectionModel = model<MutantConnection>('MutantConnection', mutantConnectionSchema, 'mutant-connections');

export default MutantConnectionModel;
