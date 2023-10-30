import express from 'express';
import checkDBConnection from '../../../cache-common/utils/checkDBConnection';
import checkServiceHealth from '../../../cache-common/utils/checkServiceHealth';
import appConfigsRepository from '../repositories/app-config';

const healthRouter = express.Router();

healthRouter.get('/health', async (req, res) => {
    try {
        const isDBConnected = checkDBConnection();
        const heights = isDBConnected ? await appConfigsRepository.getHeights().catch(() => ({})) : {};
        const healthInfo = await checkServiceHealth({ name: 'Cache Writer', dependencies: heights, isDBConnected });

        res.status(200).json(healthInfo);
    } catch (err) {
        res.status(500).json(err);
    }
});

export default healthRouter;
