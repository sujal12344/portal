import { model, Schema } from 'mongoose';

export interface TurtleConnection {
    turtleId: string;
    assetId: string;
    type:
        | 'BACK'
        | 'HEAD'
        | 'HELMET'
        | 'MASK'
        | 'ACCESSORY'
        | 'TOP'
        | 'HOUSE'
        | 'LEFT_WING'
        | 'RIGHT_WING'
        | 'PET'
        | 'TAIL';
    connectedAt: Date;
}

const turtleConnectionSchema = new Schema<TurtleConnection>({
    turtleId: { type: Schema.Types.String, index: true },
    assetId: { type: Schema.Types.String, index: true },
    type: { type: Schema.Types.String, index: true },
    connectedAt: { type: Schema.Types.Date },
});
turtleConnectionSchema.index({ turtleId: 1, assetId: 1 }, { unique: true });

const TurtleConnectionModel = model<TurtleConnection>('TurtleConnection', turtleConnectionSchema, 'turtle-connections');

export default TurtleConnectionModel;
