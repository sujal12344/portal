import { model, Schema } from 'mongoose';

export interface TurtleConnection {
    animalId: string;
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
    boostValue: number;
    connectedAt: Date;
}

const turtleConnectionSchema = new Schema<TurtleConnection>({
    animalId: { type: Schema.Types.String, index: true },
    assetId: { type: Schema.Types.String, index: true },
    type: { type: Schema.Types.String, index: true },
    boostValue: { type: Schema.Types.Number },
    connectedAt: { type: Schema.Types.Date },
});
turtleConnectionSchema.index({ animalId: 1, assetId: 1 }, { unique: true });

const TurtleConnectionModel = model<TurtleConnection>('TurtleConnection', turtleConnectionSchema, 'turtle-connections');

export default TurtleConnectionModel;
