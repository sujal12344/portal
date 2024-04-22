import { Document, model, Model, Schema } from 'mongoose';

export interface Perch {
    color: string;
    owner: string;
    available: number;
}

const { Types } = Schema;

const createPerchModel = (modelName: string, collectionName: string): Model<Document & Perch> => {
    const perchSchema = new Schema<Perch>({
        color: { type: Types.String },
        owner: { type: Types.String, index: true },
        available: { type: Types.Number },
    });

    perchSchema.index({ owner: 1, color: 1 }, { unique: true });

    return model<Document & Perch>(modelName, perchSchema, collectionName);
};

const LegacyPerchesModel = createPerchModel('LegacyPerch', 'legacy_perches');
const VPerchesModel = createPerchModel('VPerch', 'vperches');
const PerchesModel = createPerchModel('Perch', 'perches');

export { LegacyPerchesModel, VPerchesModel, PerchesModel };
