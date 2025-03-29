import axios from 'axios';
import bodyParser from 'body-parser';
import cors from 'cors';
import express from 'express';

import * as Sentry from '@sentry/node';
import { configService } from '../../../cache-common/ConfigService';
import healthRouter from './health';
import nftsRouter from './nfts';
import parentsRouter from './parents';
import apiRouter from './router';
import basePowerRouter from './turtles-basePower';
import { mantlesRouter } from './mantles';
import { achievementsRouter } from './achievements';
import { fpBoostersRouter } from './fp-boost';
const port = process.env.PORT || configService.getValue('WRITER_PORT') || 8006;

const app = express();

app.use(cors());
app.use(bodyParser.json());
app.use('/api', apiRouter);
app.use(healthRouter);
app.use('/nfts', nftsRouter);
app.use('/parents', parentsRouter);
app.use('/basepower', basePowerRouter);
app.use('/mantles', mantlesRouter);
app.use('/achievements', achievementsRouter);
app.use('/fp-boost', fpBoostersRouter);

app.get('*', (req, res) => {
    console.log(`Proxying request to ${req.url}`);
    axios
        .get(`${process.env.NODE_URL}${req.url}`)
        .then((response) => {
            res.json(response.data);
        })
        .catch((e) => {
            res.status(404).json(e?.toJSON?.() ?? e);
        });
});

const startServer = () => {
    Sentry.setupExpressErrorHandler(app);
    app.listen(port, () => {
        console.log(`Cache backend at http://localhost:${port}`);
    });
};

export default startServer;
