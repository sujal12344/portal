import { model, Schema } from 'mongoose';
import { configService } from '../ConfigService';

export interface DirectMarketProduct {
    name: string;
    basePrice: number;
    maxQuantity: number;
    onSale: boolean;
    priceAsset: string;
    growPercentage: number;
    soldQuantity: number;
    lastPrice: number;
}

const { Types } = Schema;

const directMarketProductSchema = new Schema<DirectMarketProduct>({
    name: { type: Types.String, index: true, unique: true },
    basePrice: { type: Types.Number, default: 0 },
    maxQuantity: { type: Types.Number, default: 0 },
    onSale: { type: Types.Boolean, default: false },
    priceAsset: { type: Types.String, default: configService.getValue('EGG_ASSET_ID') },
    growPercentage: { type: Types.Number, default: 0 },
    soldQuantity: { type: Types.Number, default: 0 },
});

const DirectMarketProductModel = model<DirectMarketProduct>(
    'DirectMarketProduct',
    directMarketProductSchema,
    'direct-market-products',
);

export default DirectMarketProductModel;
