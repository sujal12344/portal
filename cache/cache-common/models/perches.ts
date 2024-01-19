import { model, Schema, Document, Model } from 'mongoose';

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

const PerchesModel = createPerchModel('Perch', 'perches');
const VPerchesModel = createPerchModel('VPerch', 'vperches');

export { PerchesModel, VPerchesModel };
