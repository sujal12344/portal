import express from 'express';

import type { IMutantDetails } from '$shared/types';
import { logError } from '$shared/services/log';
import mutantsService from '../../../services/MutantsService';

const mutantsOnAddressRoutes = express.Router();

mutantsOnAddressRoutes.get('/address/:address', async (req, res) => {
    const { address } = req.params;

    const mutants = await mutantsService
        .getReadyMutants(address, {
            getOnSale: true,
            getCanBreedStatus: true,
            getFreeMutants: true,
            getOnMutarium: true,
            getMutantsBackend: true,
        })
        .catch((e): IMutantDetails[] => {
            logError(e, '[ERROR][MUTANTS ON ADDRESS]', address);
            return [];
        });
    if (mutants.length === 0) {
        return res.json([]);
    }
    res.json(mutants);
});

export default mutantsOnAddressRoutes;
