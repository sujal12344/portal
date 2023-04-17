import { model, Schema } from 'mongoose';
import { IMatchType } from './IMatchType';

const MatchSchema = new Schema<IMatchType>(
    {
        gameId: Schema.Types.ObjectId as any,
        match: Schema.Types.Mixed,
        winnerEarned: Schema.Types.Number,
        _gv: Schema.Types.Number,
    },
    { strict: false },
);

const MatchModel = model<IMatchType>('Match', MatchSchema);

export default MatchModel;
