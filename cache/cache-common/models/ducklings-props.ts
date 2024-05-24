import { model, Schema } from 'mongoose';

export interface DucklingsProps {
    assetId: string;
    level?: number;
    generation?: string;
    grownByTx?: string;
    fedSpice?: number;
    feedNeeded?: number;
    parents?: string[];
    blacklisted?: boolean;
    startPercentage?: number;
    issuedByFeedCall?: boolean;
    cleaningCheckDate?: Date;
}

const { Types } = Schema;

const ducklingPropSchema = new Schema<DucklingsProps>({
    assetId: { type: Types.String, index: true, unique: true },
    level: { type: Types.Number, required: false, default: 0 },
    generation: { type: Types.String, required: false, default: 'G' },
    grownByTx: { type: Types.String, required: false, index: true },
    fedSpice: { type: Types.Number, required: false, default: 0 },
    feedNeeded: { type: Types.Number, required: false },
    parents: [{ type: Types.String, required: false, default: 0, index: true }],
    blacklisted: { type: Types.Boolean, required: false, default: false },
    startPercentage: { type: Types.Number, required: false, default: 0 },
    issuedByFeedCall: { type: Types.Boolean, required: false, default: false },
    cleaningCheckDate: { type: Types.Date, required: false },
});

const DucklingPropsModel = model<DucklingsProps>('DucklingProps', ducklingPropSchema, 'ducklings-props');

export default DucklingPropsModel;
