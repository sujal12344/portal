import { model, Schema } from 'mongoose';
import { GameTxType } from './gameTxType';

const GameTxSchema = new Schema(
    {
        gameId: { type: Schema.Types.String, index: true },
        type: { type: Schema.Types.Number },
        tx: { type: Schema.Types.Mixed },
        playerData: { type: Schema.Types.Mixed },
    },
    { strict: false },
);

const GameTxModel = model<GameTxType>('GameTx', GameTxSchema);

export default GameTxModel;
