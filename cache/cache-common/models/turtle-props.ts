import { model, Schema } from 'mongoose';

export interface TurtleProps {
    assetId: string;
    genotype: string; // 8A-G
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
}

const { Types } = Schema;

const turtlePropSchema = new Schema<TurtleProps>({
    assetId: { type: Types.String, index: true, unique: true },
    genotype: { type: Types.String, index: true },
    genesTemplate: { type: Types.String, index: true },
    generation: { type: Types.String, index: true },
    color: { type: Types.String, index: true },
    issueNumber: { type: Types.Number, index: true, unique: false, sparse: true },
    achievements: [{ type: Types.String, index: true, default: [] }],
    parents: [{ type: Types.String, index: true, default: [] }],
    canBreed: { type: Types.Boolean, default: true, index: true },
    offspring: { type: Types.String, index: true, sparse: true },
    excluded: { type: Types.Boolean, default: false },
    productivity: { type: Types.Number },
    cleaningCheckDate: { type: Types.Date, required: false },
    basePower: { type: Types.Number, required: false },
});

const TurtlePropsModel = model<TurtleProps>('TurtleProps', turtlePropSchema, 'turtle-props');

export default TurtlePropsModel;
