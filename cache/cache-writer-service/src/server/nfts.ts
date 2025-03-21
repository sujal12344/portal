import express from 'express';
import processNftClear from '../sync/processors/cron-processors/clear-nft-processor';
import excludedProcessor from '../sync/processors/cron-processors/nft-excluded-processors';
import nftsDistributionProcessor from '../sync/processors/nfts-distribution-processor';
import patchNftsConnections from '../sync/processors/cron-processors/patch-nfts-connections';
import issueNumberProcessor from '../sync/processors/cron-processors/issue-number-processor';

const nftsRouter = express.Router();

nftsRouter.patch('/clear-nfts', async (req, res) => {
    try {
        console.info('START - Clearing NFTs');
        await processNftClear();

        return res.status(200).json({ message: 'NFTs cleared' });
    } catch (err) {
        res.status(500).json(err);
    }
});

nftsRouter.patch('/excluded', async (req, res) => {
    try {
        console.info('START - Excluding NFTs');
        await excludedProcessor();
        return res.status(200).json({ message: 'NFTs excluded' });
    } catch (err) {
        res.status(500).json(err);
    }
});

nftsRouter.patch('/distribution', async (req, res) => {
    const { fetchAll, type, names } = req.body;

    try {
        console.info('START - Processing NFT locks');
        await nftsDistributionProcessor(fetchAll, type, names);
        return res.status(200).json({ message: 'NFT distribution processed' });
    } catch (err) {
        res.status(500).json(err);
    }
});

nftsRouter.patch('/connections', async (req, res) => {
    try {
        console.info('START - Processing NFT Connections');
        await patchNftsConnections();
        return res.status(200).json({ message: 'NFT connections processed' });
    } catch (err) {
        res.status(500).json(err);
    }
});

nftsRouter.patch('/issue-number', async (req, res) => {
    try {
        console.info('START - Processing NFT numbers');
        await issueNumberProcessor();
        return res.status(200).json({ message: 'NFT numbers processed' });
    } catch (err) {
        res.status(500).json(err);
    }
});

export default nftsRouter;
