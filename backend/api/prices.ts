import express from 'express';

import DECIMALS from '$shared/domain/decimals';
import { httpClientErrorHandler } from '$shared/domain/exceptions';
import { logError } from '$shared/services/log';

import BadRequestException from '../exceptions/BadRequestException';
import exchangersService from '../services/ExchangersService';

const pricesRouter = express.Router();

pricesRouter.get('/prices/:ofAsset/:inAsset?', async (req, res) => {
    const { ofAsset, inAsset = 'USDT' } = req.params;

    if (!exchangersService.isKnownAsset(ofAsset)) {
        return httpClientErrorHandler(new BadRequestException(`${ofAsset} is unsupported asset`), res);
    }
    if (!exchangersService.isKnownAsset(inAsset)) {
        return httpClientErrorHandler(new BadRequestException(`${inAsset} is unsupported asset`), res);
    }
    try {
        if (ofAsset === inAsset) {
            res.status(200).json({
                price: DECIMALS[inAsset],
                decimals: DECIMALS[inAsset],
                error: null,
            });
        } else {
            const { price, error } = await exchangersService.getPrice(ofAsset, inAsset);
            res.status(200).json({
                price,
                decimals: DECIMALS[inAsset],
                error,
            });
        }
    } catch (e) {
        logError(e, '[ERROR][GET PRICE]');
        httpClientErrorHandler(e, res);
    }
});

export default pricesRouter;
