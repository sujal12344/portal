import express from 'express';
import { checkDBConnection } from '../../utils/checkDBConnection';
import { checkServiceHealth } from '../../utils/checkServiceHealth';

const healthRouter = express.Router();

healthRouter.get('/health', async (req, res) => {
    try {
        const isDBConnected = checkDBConnection();
        const healthInfo = await checkServiceHealth({ name: 'Gameserver', dependencies: {}, isDBConnected });

        res.status(200).json(healthInfo);
    } catch (err) {
        res.status(500).json(err);
    }
});

export default healthRouter;
