import { Document, Model, model, Schema } from 'mongoose';
import { IPlayerType } from './IPlayerType';

// TODO: Maybe referencing through 'this' could help eliminate this suppression
/* eslint-disable @typescript-eslint/no-use-before-define */

export interface IPlayerDocument extends IPlayerType, Document {}
export interface IPlayerModel extends Model<IPlayerDocument> {
    FindOrCreate(address: string, project?: any): Promise<IPlayerDocument>;
    Create(address: string): Promise<IPlayerDocument>;
}

const PlayerSchema = new Schema<IPlayerDocument>(
    {
        address: { type: Schema.Types.String, unique: true, index: 'hashed' },
        autoSelectFarm: { type: Schema.Types.String },
        state: { type: Schema.Types.Mixed, select: false },
        isBanned: { type: Schema.Types.Boolean, default: false },
        lastIp: { type: Schema.Types.String },
    },
    { strict: false },
);

PlayerSchema.statics.Create = async (address: string): Promise<IPlayerDocument> =>
    PlayerModel.create({
        address,
        stats: {},
    });

PlayerSchema.statics.FindOrCreate = async (address: string, project?: any): Promise<IPlayerDocument> => {
    const player = await PlayerModel.findOne({ address }, project).exec();
    if (player) return player;

    return PlayerModel.Create(address);
};

const PlayerModel = model<IPlayerDocument, IPlayerModel>('Player', PlayerSchema);

export default PlayerModel;
