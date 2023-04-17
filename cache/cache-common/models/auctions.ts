import { model, Schema } from 'mongoose';

export interface Bid {
    bidId: string;
    amount: number;
    author: string;
    status: 'open' | 'cancelled' | 'finished';
}

export interface Auction {
    auctionId: string;
    assetId: string;
    description: string;
    instantPrice: number;
    startPrice: number;
    startedAt: number;
    status: 'open' | 'cancelled' | 'finished';
    currency: string;
}

const auctionSchema = new Schema<Auction>({
    auctionId: { type: Schema.Types.String, index: true, unique: true },
    assetId: { type: Schema.Types.String, index: true },
    status: { type: Schema.Types.String, index: true },
    description: Schema.Types.String,
    instantPrice: Schema.Types.Number,
    startPrice: Schema.Types.Number,
    startedAt: Schema.Types.Number,
    currency: Schema.Types.String,
});

const AuctionModel = model<Auction>('Auction', auctionSchema, 'auctions');

export default AuctionModel;
