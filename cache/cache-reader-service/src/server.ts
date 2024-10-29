import * as Sentry from '@sentry/node';
import axios from 'axios';
import cors from 'cors';
import express from 'express';
import { configService } from '../../cache-common/ConfigService';
import apiRouter from './api';
import './sentry';

const port = process.env.PORT || configService.getValue('READER_PORT') || 8002;

const app = express();
app.use(cors());
app.use(apiRouter);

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
