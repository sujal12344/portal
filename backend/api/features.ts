import express from 'express';

import { logError } from '$shared/services/log';
import { httpClientErrorHandler } from '$shared/domain/exceptions';

import featuresService from '../services/FeaturesService';

const featureFlagsRouter = express.Router();

featureFlagsRouter.use('/features', async (req, res) => {
    const { detailed } = req.query;

    try {
        const featureFlags = detailed
            ? await featuresService.getActiveFeatures({ detailed: true })
            : await featuresService.getActiveFeatures();

        res.status(200).json(featureFlags);
    } catch (e) {
        logError(e, '[ERROR][GET FEATURES]');
        httpClientErrorHandler(e, res);
    }
});

export default featureFlagsRouter;
