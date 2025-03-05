import { model, Schema } from 'mongoose';

export interface DuckProps {
    assetId: string;
    genotype: string; // 8A-G
    genesTemplate: string; // 8A
    generation: string; // G
    color: string; // R
    issueNumber: number;
    achievements: string[];
    parents: string[];
    offspring?: string;
    offspringIsDuckling?: boolean;
    grownFrom?: string;
    excluded?: boolean;
    productivity?: number;
    cleaningCheckDate?: Date;
    basePower?: number;
    veggBasePower?: number;
    farmingPower?: number;
    veggFarmingPower?: number;
    canBreed: boolean;
}

const { Types } = Schema;

const duckPropSchema = new Schema<DuckProps>({
    assetId: { type: Types.String, index: true, unique: true },
    genotype: { type: Types.String, index: true },
    genesTemplate: { type: Types.String, index: true },
    generation: { type: Types.String, index: true },
    color: { type: Types.String, index: true },
    issueNumber: { type: Types.Number, index: true, sparse: true, unique: false },
    achievements: [{ type: Types.String, index: true, default: [] }],
    parents: [{ type: Types.String, index: true, default: [] }],
    canBreed: { type: Types.Boolean, index: true, default: true },
    offspring: { type: Types.String, index: true, sparse: true },
    offspringIsDuckling: { type: Types.Boolean, default: false },
    grownFrom: { type: Types.String, required: false, index: true, sparse: true },
    excluded: { type: Types.Boolean, default: false },
    productivity: { type: Types.Number },
    cleaningCheckDate: { type: Types.Date, required: false },
    basePower: { type: Types.Number },
    veggBasePower: { type: Types.Number },
    farmingPower: { type: Types.Number },
    veggFarmingPower: { type: Types.Number },
});

const DuckPropsModel = model<DuckProps>('DuckProps', duckPropSchema, 'duck-props');

export default DuckPropsModel;
