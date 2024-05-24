import express from 'express';
import processNftClear from '../sync/processors/clear-nft-processor';

const nftsRouter = express.Router();

nftsRouter.patch('/clear-nfts', async (req, res) => {
    try {
        console.log('START - Clearing NFTs');
        await processNftClear();

        return res.status(200).json({ message: 'NFTs cleared' });
    } catch (err) {
        res.status(500).json(err);
    }
});

export default nftsRouter;
