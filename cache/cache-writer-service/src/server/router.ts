import express from 'express';

import ducksRepository from '../repositories/ducks';

const router = express.Router();

router.post('/ducks/productivity', async (req, res) => {
    try {
        await ducksRepository.updateProductivity(req.body);
        res.status(200).send();
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

export default router;
