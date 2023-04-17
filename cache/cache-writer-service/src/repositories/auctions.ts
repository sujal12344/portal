import { type Auction, type Bid, AuctionModel, BidModel } from '../../../cache-common/models';

const auctionsRepository = {
    createAuction: async (auction: Auction): Promise<void> => {
        await AuctionModel.updateOne({ auctionId: auction.auctionId }, { $set: auction }, { upsert: true }).exec();
    },

    cancelAuction: async (auctionId: string): Promise<void> => {
        await AuctionModel.updateOne({ auctionId }, { $set: { status: 'cancelled' } }).exec();
    },

    instantBuy: async (auctionId: string): Promise<void> => {
        await AuctionModel.updateOne({ auctionId }, { $set: { status: 'finished' } }).exec();
    },

    placeAuctionBid: async (bid: Bid): Promise<void> => {
        await BidModel.updateOne({ bidId: bid.bidId }, { $set: bid }, { upsert: true }).exec();
    },

    acceptAuctionBid: async (auctionId: string, bidId: string): Promise<void> => {
        await AuctionModel.updateOne({ auctionId }, { $set: { status: 'finished' } }).exec();
        await BidModel.updateOne({ bidId }, { $set: { status: 'finished' } }).exec();
    },

    cancelAuctionBid: async (bidId: string): Promise<void> => {
        await BidModel.updateOne({ bidId }, { $set: { status: 'canceled' } }).exec();
    },
};

export default auctionsRepository;
