import { Router } from 'express';
import processAchievements from '../sync/processors/cron-processors/achievements-processors';

export const achievementsRouter = Router();

achievementsRouter.patch('/', async (req, res) => {
    const { fullRefetch } = req.body;

    try {
        console.log('START - Process Achievements');
        await processAchievements(fullRefetch);
        return res.status(200).json({ message: 'All Achievements was given.' });
    } catch (err) {
        res.status(500).json(err);
    }
});
