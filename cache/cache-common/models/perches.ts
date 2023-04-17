import { model, Schema } from 'mongoose';

export interface Perch {
    color: string;
    owner: string;
    available: number;
}

const { Types } = Schema;

const perchesSchema = new Schema<Perch>({
    color: { type: Types.String },
    owner: { type: Types.String, index: true },
    available: { type: Types.Number },
});

perchesSchema.index({ owner: 1, color: 1 }, { unique: true });

const PerchesModel = model<Perch>('Perch', perchesSchema, 'perches');

export default PerchesModel;
