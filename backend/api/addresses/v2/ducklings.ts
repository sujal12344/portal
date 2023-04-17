import express from 'express';

import { logError } from '$shared/services/log';
import { httpClientErrorHandler } from '$shared/domain/exceptions';

import addressGuard from '../../../middlewares/address-guard';
import ducklingsService from '../../../services/DucklingsService';
import { parsePagination, parseSort } from '../../../utils';

const addressDucklingsRouter = express.Router();

addressDucklingsRouter.get('/:address/ducklings', addressGuard, async (req, res) => {
    const { address } = req.params;
    const { page, size } = parsePagination(req);
    const sorts = parseSort(req);

    try {
        const { data, pagination } = await ducklingsService.fetchUserDucklings(address, { page, size }, sorts);

        return res.status(200).json({
            data,
            pagination,
        });
    } catch (e) {
        logError(e, '[ERROR][GET USER DUCKLINGS]', address);
        httpClientErrorHandler(e, res);
    }
});

export default addressDucklingsRouter;
