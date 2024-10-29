import { model, Schema } from 'mongoose';
import { IHuntSpecialEvent, RewardTypesEnum } from '../../config/types';

const huntSpecialEvent = new Schema<IHuntSpecialEvent>({
    name: { type: Schema.Types.String },
    feature: { type: Schema.Types.String },
    rewards: [
        {
            type: { type: Schema.Types.String, required: true, uppercase: true, enum: RewardTypesEnum },
            kind: { type: Schema.Types.String, required: true, uppercase: true, enum: ['UNIQUE', 'COMMON'] },
            name: { type: Schema.Types.String, required: true, uppercase: true },
            chance: { type: Schema.Types.Mixed, required: true },
        },
    ],
});

const HuntSpecialEventsModel = model<IHuntSpecialEvent>('HuntSpecialEvent', huntSpecialEvent, 'hunt-special-events');

export default HuntSpecialEventsModel;
