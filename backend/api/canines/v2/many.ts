import express from 'express';

import { httpClientErrorHandler } from '$shared/domain/exceptions';
import { logError } from '$shared/services/log';

import cacheService from '../../../services/CacheService';
import { parseSort } from '../../../utils';

const manyCaninesRouter = express.Router();

manyCaninesRouter.get('/locked-on/:addressId', (req, res) => {
    const { addressId } = req.params;
    const sort = parseSort(req);

    return cacheService.fetchLockedOnAddressesCanines([addressId], { size: 200_0000 }, sort).then(
        (data) => res.status(200).json({ data }),
        (error) => {
            logError(error, '[ERROR][GET LOCKED CANINES]', addressId);
            httpClientErrorHandler(error, res);
        },
    );
});

export default manyCaninesRouter;
