import express from 'express';

import { logError } from '$shared/services/log';
import { httpClientErrorHandler } from '$shared/domain/exceptions';

import { parseSort } from '../../../utils';
import cacheService from '../../../services/CacheService';

const manyMutantsRouter = express.Router();

manyMutantsRouter.get('/locked-on/:addressId', (req, res) => {
    const { addressId } = req.params;
    const sort = parseSort(req);

    return cacheService.fetchLockedOnAddressesMutants([addressId], { size: 200_0000 }, sort).then(
        (data) => res.status(200).json({ data }),
        (error) => {
            logError(error, '[ERROR][GET LOCKED MUTANTS]', addressId);
            httpClientErrorHandler(error, res);
        },
    );
});

export default manyMutantsRouter;
