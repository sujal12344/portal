import { model, Schema } from 'mongoose';

import type { IHuntDiscountEntry } from '../../config/types';

const { Types } = Schema;

const huntDiscountSchema = new Schema<IHuntDiscountEntry>({
    features: [{ type: Types.String, enum: ['ROPE'], required: true, index: true }],
    amount: { type: Types.Number, required: true },
    addresses: [{ type: Types.String, required: true, index: true }],
    since: { type: Types.Date },
    until: { type: Types.Date },
});

const HuntDiscountsModel = model<IHuntDiscountEntry>('HuntDiscount', huntDiscountSchema, 'hunt-discounts');

export default HuntDiscountsModel;
