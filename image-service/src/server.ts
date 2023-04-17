import express from 'express';

import { log } from '$shared/services/log';

import imageRoutes from './routes/images';

const app = express();
const port = process.env.PORT || 8010;

app.use('/api', imageRoutes);

export const startServer = (): void => {
    app.listen(port, () => {
        log(`Ducks image service at http://localhost:${port}`);
    });
};
