import { model, Schema } from 'mongoose';

export interface MutantProps {
    assetId: string;
    genotype: string; // 8A-G
    description: string;
    genesTemplate: string; // 8A
    generation: string; // G
    color: string; // R
    issueNumber: number;
    achievements: string[];
    parents: string[];
    offspring?: string;
    excluded?: boolean;
    productivity?: number;
    cleaningCheckDate?: Date;
    basePower?: number;
    farmingPower?: number;
}

const { Types } = Schema;

const mutantPropSchema = new Schema<MutantProps>({
    assetId: { type: Types.String, index: true, unique: true },
    genotype: { type: Types.String, index: true },
    description: { type: Types.String, index: true },
    genesTemplate: { type: Types.String, index: true },
    generation: { type: Types.String, index: true },
    color: { type: Types.String, index: true },
    issueNumber: { type: Types.Number, index: true, unique: false, sparse: true },
    achievements: [{ type: Types.String, index: true, default: [] }],
    parents: [{ type: Types.String, index: true, default: [] }],
    offspring: { type: Types.String, index: true, sparse: true },
    excluded: { type: Types.Boolean, default: false },
    productivity: { type: Types.Number },
    cleaningCheckDate: { type: Types.Date, required: false },
    basePower: { type: Types.Number, required: false },
    farmingPower: { type: Types.Number },
});

const MutantPropsModel = model<MutantProps>('MutantProps', mutantPropSchema, 'mutant-props');

export default MutantPropsModel;
