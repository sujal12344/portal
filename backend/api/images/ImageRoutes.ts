/* eslint-disable @typescript-eslint/no-explicit-any */
import express from 'express';

import { urlString } from '$shared/utils';

import { log } from 'console';
import { IMAGES_SERVICE_URL } from '../../constants';
import { getDuckPreviewImage, getFarmPreviewImage, getRewardPreviewImage } from './getDuckPreviewImage';
import { getItemPreviewImage } from './getItemPreviewImage';
import { getMutantPreviewImage } from './getMutantPreviewImage';
import { getTurtlePreviewImage } from './getTurtlePreviewImage';
import { AnimalType } from '$shared/types/animals';
import { getAnimalPreviewImage } from './getAnimalPreviewImage';

const previewsCache = {};
const getCacheKey = (id, cacheId) => `${id}-${cacheId}`;

const ImageRoutes = express.Router();

ImageRoutes.get('/preview/:type/:id', async (req, res) => {
    const type = req.params.type;
    const cacheId = req.query.cacheId ? req.query.cacheId : null;
    const auctionId = req.query.auctionId ? (req.query.auctionId as string) : null;

    if (
        !Object.values(AnimalType).includes(type.toUpperCase() as AnimalType) &&
        type !== 'portfolio' &&
        type !== 'reward' &&
        type !== 'item'
    ) {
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
        } else if (type == 'turtle') {
            imageBuffer = await getTurtlePreviewImage(id, auctionId);
        } else if (type == 'item') {
            imageBuffer = await getItemPreviewImage(id);
        } else if (type == 'mutant') {
            imageBuffer = await getMutantPreviewImage(id, auctionId);
        } else if (Object.values(AnimalType).includes(type.toUpperCase() as AnimalType)) {
            imageBuffer = await getAnimalPreviewImage(id, type.toUpperCase() as AnimalType, auctionId);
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

    if (
        !Object.values(AnimalType).includes(type.toUpperCase() as AnimalType) &&
        type !== 'portfolio' &&
        type !== 'reward' &&
        type !== 'item'
    ) {
        log(`preload error`);
        res.sendStatus(404);
        return;
    }

    const id = req.params.id.split('.')[0];
    const cacheId = Date.now();
    const auctionId = req.query.auctionId ? String(req.query.auctionId) : null;
    try {
        if (type === 'reward') {
            previewsCache[getCacheKey(id, cacheId)] = await getRewardPreviewImage(id);
        } else if (type === 'duck') {
            previewsCache[getCacheKey(id, cacheId)] = await getDuckPreviewImage(id, auctionId);
        } else if (type === 'portfolio') {
            previewsCache[getCacheKey(id, cacheId)] = await getFarmPreviewImage(id);
        } else if (type == 'turtle') {
            previewsCache[getCacheKey(id, cacheId)] = await getTurtlePreviewImage(id, auctionId);
        } else if (type == 'item') {
            previewsCache[getCacheKey(id, cacheId)] = await getItemPreviewImage(id);
        } else if (type == 'mutant') {
            previewsCache[getCacheKey(id, cacheId)] = await getMutantPreviewImage(id, auctionId);
        } else if (Object.values(AnimalType).includes(type.toUpperCase() as AnimalType)) {
            previewsCache[getCacheKey(id, cacheId)] = await getAnimalPreviewImage(
                id,
                type.toUpperCase() as AnimalType,
                auctionId,
            );
        }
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

ImageRoutes.get('/turtles/:filename', async (req, res) => {
    const { filename } = req.params;
    const [name, ext] = filename.split('.');

    res.redirect(urlString(`${IMAGES_SERVICE_URL}/api/images/TRTL-${name}-GG.${ext}`, { ...req.query } as any));
});

ImageRoutes.get('/mutants/:filename', async (req, res) => {
    const { filename } = req.params;
    const [name, ext] = filename.split('.');

    res.redirect(urlString(`${IMAGES_SERVICE_URL}/api/images/MTNT-${name}-GG.${ext}`, { ...req.query } as any));
});
ImageRoutes.get('/eagles/:filename', async (req, res) => {
    const { filename } = req.params;
    const [name, ext] = filename.split('.');

    res.redirect(urlString(`${IMAGES_SERVICE_URL}/api/images/EAGL-${name}-GG.${ext}`, { ...req.query } as any));
});

ImageRoutes.get('/perches/:filename', (req, res) => {
    const { filename } = req.params;

    res.redirect(urlString(`${IMAGES_SERVICE_URL}/api/perches/${filename}`, { ...req.query } as any));
});

ImageRoutes.get('/vperches/:filename', (req, res) => {
    // const { filename } = req.params;

    res.redirect(urlString(`${IMAGES_SERVICE_URL}/api/vperches/P.svg`, { ...req.query } as any));
});

ImageRoutes.get('/beaches/:filename', (req, res) => {
    const { filename } = req.params;

    res.redirect(urlString(`${IMAGES_SERVICE_URL}/api/beaches/${filename}`, { ...req.query } as any));
});

ImageRoutes.get('/mutariums/:filename', (req, res) => {
    const { filename } = req.params;

    res.redirect(urlString(`${IMAGES_SERVICE_URL}/api/mutariums/${filename}`, { ...req.query } as any));
});

ImageRoutes.get('/dockings/:filename', (req, res) => {
    const { filename } = req.params;

    res.redirect(urlString(`${IMAGES_SERVICE_URL}/api/dockings/${filename}`, { ...req.query } as any));
});

ImageRoutes.get('/battlegrounds/:filename', (req, res) => {
    const { filename } = req.params;

    res.redirect(urlString(`${IMAGES_SERVICE_URL}/api/battlegrounds/${filename}`, { ...req.query } as any));
});

ImageRoutes.get('/garages/:filename', (req, res) => {
    const { filename } = req.params;

    res.redirect(urlString(`${IMAGES_SERVICE_URL}/api/garages/${filename}`, { ...req.query } as any));
});

ImageRoutes.get('/images/:filename', async (req, res) => {
    const { filename } = req.params;

    res.redirect(urlString(`${IMAGES_SERVICE_URL}/api/images/${filename}`, { ...req.query } as any));
});

export default ImageRoutes;
