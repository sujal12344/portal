import express from 'express';
import proxy from 'express-http-proxy';

import { DUXPLORER_URL } from '../../constants';

const ducklingsRoutes = express.Router();

ducklingsRoutes.get(
    '/v1/global-stats/*',
    proxy(DUXPLORER_URL, {
        proxyReqPathResolver: (req) => req.url.replace('/v1/global-stats', ''),
    }),
);

export default ducklingsRoutes;
