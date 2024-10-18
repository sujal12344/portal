import { model, Schema } from 'mongoose';

export interface CanineProps {
    assetId: string;
    genotype: string; // 8A-G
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

const caninePropSchema = new Schema<CanineProps>({
    assetId: { type: Types.String, index: true, unique: true },
    genotype: { type: Types.String, index: true },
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

const CaninePropsModel = model<CanineProps>('CanineProps', caninePropSchema, 'canine-props');

export default CaninePropsModel;
