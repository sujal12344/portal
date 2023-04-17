import { model, Schema } from 'mongoose';

export interface Bid {
    bidId: string;
    auctionId: string;
    amount: number;
    author: string;
    status: 'open' | 'cancelled' | 'finished';
}

const bidSchema = new Schema<Bid>({
    bidId: { type: Schema.Types.String, index: true, unique: true },
    auctionId: { type: Schema.Types.String, index: true },
    author: { type: Schema.Types.String, index: true },
    amount: Schema.Types.Number,
    status: Schema.Types.String,
});

const BidModel = model<Bid>('Bid', bidSchema, 'bids');

export default BidModel;
