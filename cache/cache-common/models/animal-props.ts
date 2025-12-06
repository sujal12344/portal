import { model, Schema } from 'mongoose';

export interface AnimalProps {
    assetId: string;
    genotype: string; // 8A-G
    description: string;
    genesTemplate: string; // 8A
    generation: string; // G
    color: string; // R
    issueNumber: number;
    achievements: string[];
    parents: string[];
    canBreed: boolean;
    offspring?: string;
    excluded?: boolean;
    productivity?: number;
    cleaningCheckDate?: Date;
    basePower?: number;
    farmingPower?: number;
}

const { Types } = Schema;

const animalPropSchema = new Schema<AnimalProps>({
    assetId: { type: Types.String, index: true, unique: true },
    genotype: { type: Types.String, index: true },
    description: { type: Types.String, index: true },
    genesTemplate: { type: Types.String, index: true },
    generation: { type: Types.String, index: true },
    color: { type: Types.String, index: true },
    issueNumber: { type: Types.Number, index: true, unique: false, sparse: true },
    achievements: [{ type: Types.String, index: true, default: [] }],
    parents: [{ type: Types.String, index: true, default: [] }],
    canBreed: { type: Types.Boolean, index: true, default: true },
    offspring: { type: Types.String, index: true, sparse: true },
    excluded: { type: Types.Boolean, default: false },
    productivity: { type: Types.Number },
    cleaningCheckDate: { type: Types.Date, required: false },
    basePower: { type: Types.Number, required: false },
    farmingPower: { type: Types.Number },
});

export const MutantPropsModel = model<AnimalProps>('MutantProps', animalPropSchema, 'mutant-props');

export const CaninePropsModel = model<AnimalProps>('CanineProps', animalPropSchema, 'canine-props');

export const FelinePropsModel = model<AnimalProps>('FelineProps', animalPropSchema, 'feline-props');

export const EaglePropsModel = model<AnimalProps>('EagleProps', animalPropSchema, 'eagle-props');

export const BullPropsModel = model<AnimalProps>('BullProps', animalPropSchema, 'bull-props');
