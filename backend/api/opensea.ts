import express from 'express';

import { APP_URL } from '../constants';
import openseaService from '../services/OpenseaService';

const openseaRouter = express.Router();

openseaRouter.use('/opensea-meta/:duckId', async (req, res) => {
    const { duckId } = req.params;

    try {
        const metaData = await openseaService.getDuckParams(duckId);

        res.status(200).json(metaData);
    } catch (e) {
        // eslint-disable-next-line no-console
        console.log('Failed to return opensea metadata', e);

        res.status(200).json({
            name: 'Unknown duck',
            assetId: duckId,
            description: '',
            image: `${APP_URL}/img/metaverse/ducklization_img.png`,
            // eslint-disable-next-line camelcase
            external_url: `${APP_URL}/duck/${duckId}`,
        });
    }
});

openseaRouter.use('/v1/opensea-nfts/:duckId', async (req, res) => {
    const { duckId } = req.params;

    try {
        const result = await openseaService.getNftByAssetId(duckId);

        res.status(200).json(result);
    } catch (e) {
        res.status(500).json({
            message: e.message,
        });
    }
});

openseaRouter.use('/v1/opensea-nfts', async (req, res) => {
    const { duckId } = req.query;

    try {
        if (typeof duckId === 'string') {
            const result = await openseaService.getNftByAssetId(duckId);

            return res.status(200).json({
                data: [result],
            });
        }

        const result = await openseaService.getAllNfts();

        return res.status(200).json({
            data: result,
        });
    } catch (e) {
        res.status(500).json({
            message: e.message,
        });
    }
});

export default openseaRouter;
