import express from 'express';

import { urlString } from '$shared/utils';

import { getRewardPreviewImage, getDuckPreviewImage, getFarmPreviewImage } from './getDuckPreviewImage';
import { IMAGES_SERVICE_URL } from '../../constants';

const previewsCache = {};
const getCacheKey = (id, cacheId) => `${id}-${cacheId}`;

const ImageRoutes = express.Router();

ImageRoutes.get('/preview/:type/:id', async (req, res) => {
    const type = req.params.type;
    const cacheId = req.query.cacheId ? req.query.cacheId : null;
    const auctionId = req.query.auctionId ? (req.query.auctionId as string) : null;

    if (type !== 'duck' && type !== 'portfolio' && type !== 'reward') {
        res.sendStatus(404);
        return;
    }

    const id = req.params.id.split('.')[0];
    const cacheKey = getCacheKey(id, cacheId);

    if (cacheId && previewsCache[cacheKey]) {
        res.set('Content-Type', 'image/png');
        res.end(previewsCache[cacheKey]);
        return;
    }

    try {
        let imageBuffer;

        if (type === 'reward') {
            imageBuffer = await getRewardPreviewImage(id);
        } else if (type === 'duck') {
            imageBuffer = await getDuckPreviewImage(id, auctionId);
        } else if (type === 'portfolio') {
            imageBuffer = await getFarmPreviewImage(id);
        }

        res.set('Content-Type', 'image/png');
        res.end(imageBuffer);
    } catch (e) {
        console.error('Error occurred during preview generation:', e);
        res.sendStatus(404);
    }
});

ImageRoutes.get('/preview/preload/:type/:id', async (req, res) => {
    const type = req.params.type;
    if (type !== 'duck') {
        res.sendStatus(404);
        return;
    }

    const id = req.params.id.split('.')[0];
    const cacheId = Date.now();
    const auctionId = req.query.auctionId ? String(req.query.auctionId) : null;
    try {
        previewsCache[getCacheKey(id, cacheId)] = await getDuckPreviewImage(id, auctionId);
        res.json({
            id,
            cacheId,
            auctionId,
        });
    } catch (e) {
        console.error('Error occurred during preview preload generation:', e);
        res.sendStatus(404);
    }
});

ImageRoutes.get('/ducks/:filename', async (req, res) => {
    const { filename } = req.params;
    const [name, ext] = filename.split('.');

    res.redirect(urlString(`${IMAGES_SERVICE_URL}/api/images/DUCK-${name}-GG.${ext}`, { ...req.query } as any));
});

ImageRoutes.get('/perches/:filename', (req, res) => {
    const { filename } = req.params;

    res.redirect(urlString(`${IMAGES_SERVICE_URL}/api/perches/${filename}`, { ...req.query } as any));
});

ImageRoutes.get('/beaches/:filename', (req, res) => {
    const { filename } = req.params;

    res.redirect(urlString(`${IMAGES_SERVICE_URL}/api/beaches/${filename}`, { ...req.query } as any));
});

ImageRoutes.get('/images/:filename', async (req, res) => {
    const { filename } = req.params;

    res.redirect(urlString(`${IMAGES_SERVICE_URL}/api/images/${filename}`, { ...req.query } as any));
});

export default ImageRoutes;
