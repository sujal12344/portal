import { Document, Model, model, Schema } from 'mongoose';
import { IGameType } from './IGameType';

export interface IGameDocument extends IGameType, Document {}

interface IGameModel extends Model<IGameDocument> {
    CreateLap: () => Promise<IGameDocument>;
}

const GameSchema = new Schema<IGameDocument>(
    {
        title: String,
        isActive: { type: Schema.Types.Boolean, index: true },
        slug: { type: Schema.Types.String },
        text: String,
        caption: String,
        startDate: Date as any,
        endDate: Date as any,
        prize: String,
        farmsStats: { type: Schema.Types.Mixed },

        wins: Number,
        winsFactor: Number,
        winsFactors: { type: Schema.Types.Mixed },
        base: Number,
        coefficient: Number,
        subSum: Number,
        budget: Number,
    },
    { minimize: false },
);

const GameModel = model<IGameDocument, IGameModel>('Game', GameSchema, 'games');

export default GameModel;
