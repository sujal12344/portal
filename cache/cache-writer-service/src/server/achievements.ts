import { Router } from 'express';
import processAchievements from '../sync/processors/cron-processors/achievements-processors';

export const achievementsRouter = Router();

achievementsRouter.patch('/:type?', async (req, res) => {
    const { type } = req.params;

    try {
        console.log(`START - Process Achievements for type: ${type || 'all types'}`);
        await processAchievements(type);
        return res.status(200).json({ message: `All Achievements for ${type || 'all types'} were given.` });
    } catch (err) {
        res.status(500).json(err);
    }
});
