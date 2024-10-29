import express from 'express';

import appConfigService from '../../services/AppConfigService';
import cacheService from '../../services/CacheService';

const BlockchainRoutes = express.Router();

BlockchainRoutes.get('/blocks/height', async (req, res) => {
    try {
        const value = await appConfigService.get('CURRENT_HEIGHT');

        return res.json({ height: value });
    } catch (e) {
        if (e.response && e.response.status) {
            res.sendStatus(e.response.status);
        } else {
            res.sendStatus(404);
        }
    }
});

BlockchainRoutes.get('/addresses/data/:address/:key', async (req, res) => {
    const { address, key } = req.params;

    return cacheService
        .fetchBlockchainKeyData(address, key)
        .then((data) => {
            res.json(data);
        })
        .catch((e) => {
            if (e.response && e.response.status) {
                res.sendStatus(e.response.status);
            } else {
                res.sendStatus(404);
            }
        });
});

BlockchainRoutes.get('/addresses/data/:address', async (req, res) => {
    const url = req.originalUrl.replace('/api', '').replace('/blockchain', '');

    return cacheService
        .fetchBlockchainData(url)
        .then((data) => {
            res.json(data);
        })
        .catch((e) => {
            if (e.response && e.response.status) {
                res.sendStatus(e.response.status);
            } else {
                res.sendStatus(500);
            }
        });
});

export default BlockchainRoutes;
