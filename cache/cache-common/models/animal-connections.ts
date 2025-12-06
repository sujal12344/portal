import { model, Schema } from 'mongoose';

export interface AnimalConnection {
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
    connectedAt: Date;
    boostValue: number;
}

const animalConnectionSchema = new Schema<AnimalConnection>({
    animalId: { type: Schema.Types.String, index: true },
    assetId: { type: Schema.Types.String, index: true },
    type: { type: Schema.Types.String, index: true },
    connectedAt: { type: Schema.Types.Date },
    boostValue: { type: Schema.Types.Number },
});

animalConnectionSchema.index({ animalId: 1, assetId: 1 }, { unique: true });

export const CanineConnectionModel = model<AnimalConnection>(
    'CanineConnection',
    animalConnectionSchema,
    'canine-connections',
);

export const FelineConnectionModel = model<AnimalConnection>(
    'FelineConnection',
    animalConnectionSchema,
    'feline-connections',
);

export const MutantConnectionModel = model<AnimalConnection>(
    'MutantConnection',
    animalConnectionSchema,
    'mutant-connections',
);

export const TurtleConnectionModel = model<AnimalConnection>(
    'TurtleConnection',
    animalConnectionSchema,
    'turtle-connections',
);

export const EagleConnectionModel = model<AnimalConnection>(
    'EagleConnection',
    animalConnectionSchema,
    'eagle-connections',
);

export const BullConnectionModel = model<AnimalConnection>(
    'BullConnection',
    animalConnectionSchema,
    'bull-connections',
);
