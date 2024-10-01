import './sentry';
import express from 'express';
import * as path from 'path';
import cors from 'cors';

import { Ducks, Turtles, Canines, Felines } from '$shared/constants';

import connectGameMongoose from './models/game-mongo';
import banRequests from './middlewares/ban-requests';
import appConfigsRouter from './api/app-congigs';
import CacheRoutes from './api/cache/CacheRoutes';
import ScanServiceRoutes from './api/scan/ScanServiceRoutes';
import BlockchainRoutes from './api/blockchain/BlockchainRoutes';
import ducklingsRoutes from './api/ducklings';
import LapsDataRoutes from './api/laps/LapsDataRoutes';
import CollectiveFarmsRoutes from './api/collective-farms/CollectiveFarmsRoutes';
import EggRoutes from './api/egg/EggRoutes';
import ImageRoutes from './api/images/ImageRoutes';
import PaymentLogRoutes from './api/payment-log/PaymentLogRoutes';
import AnalyticsRoutes from './api/analytics/AnalyticsRoutes';
import IndexRoutes from './api/landing/IndexPage';
import openseaRouter from './api/opensea';
import featureFlagsRouter from './api/features';
import jobsRouter from './api/jobs';
import eventsRouter from './api/qr-hunt';
import huntRouter from './api/hunt';
import addressesRouter from './api/addresses';
import announcementsRouter from './api/announcements';
import userAnnouncementsRouter from './api/user-announcements';
import ducksRouter from './api/ducks';
import turtlesRouter from './api/turtles';
import itemsRouter from './api/items';
import adminRouter from './api/admin';
import statisticsRouter from './api/statistics';
import auctionsRoutes from './api/auctions';
import paymentRouter from './api/payment';
import pricesRouter from './api/prices';
import rentalDucksRouter from './api/rental-ducks';
import transactionsRouter from './api/transactions';
import duxplorerProxyRouter from './api/duxplorer-proxy';
import BullBoard from './game/bullmq/monitor/BullBoard';
import BullQueues from './game/bullmq/BullQueues';
import healthRouter from './api/health/health';
import referralRouter from './api/referral';
import richlistRoutes from './api/richlist';
import mutantsRouter from './api/mutants';
import caninesRouter from './api/canines';
import felinesRouter from './api/felines';
import * as Sentry from '@sentry/node';

const startApp = async (): Promise<void> => {
    const app = express();
    const port = process.env.PORT || 8000;

    app.use(banRequests);
    app.get(['/index.html', '/'], IndexRoutes);
    const staticPath = path.resolve(__dirname, '../build/');
    app.use(cors({ allowedHeaders: '*', methods: '*', origin: '*' }));
    app.use(express.static(staticPath));

    app.use('/api/hunt', huntRouter);
    app.use('/api/v0', ScanServiceRoutes);
    app.use('/api/blockchain', BlockchainRoutes);
    app.use('/api/v1/duck-names', (req, res) => res.json(Ducks));
    app.use('/api/v1/turtle-names', (req, res) => res.json(Turtles));
    app.use('/api/v1/canine-names', (req, res) => res.json(Canines));
    app.use('/api/v1/feline-names', (req, res) => res.json(Felines));

    app.use('/api', openseaRouter);

    app.use('/api/v1', appConfigsRouter);
    app.use('/api/v1', announcementsRouter);
    app.use('/api/v1', userAnnouncementsRouter);
    app.use('/api', addressesRouter);
    app.use('/api', ducksRouter);
    app.use('/api', turtlesRouter);
    app.use('/api', mutantsRouter);
    app.use('/api', caninesRouter);
    app.use('/api', felinesRouter);
    app.use('/api', itemsRouter);
    app.use('/api', ducklingsRoutes);
    app.use('/api', transactionsRouter);
    app.use('/api/v1', LapsDataRoutes);
    app.use('/api/v1', CollectiveFarmsRoutes);
    app.use('/api/v1', EggRoutes);
    app.use('/api/v1', ImageRoutes);
    app.use('/api/v1', PaymentLogRoutes);
    app.use('/api/v1', featureFlagsRouter);
    app.use('/api/v1', jobsRouter);
    app.use('/api/v1', eventsRouter);
    app.use('/api/v1', adminRouter);
    app.use('/api/v1', pricesRouter);
    app.use('/api', rentalDucksRouter);
    app.use('/api', referralRouter);
    app.use('/api/v1/analytics', AnalyticsRoutes);
    app.use('/api/v1/cache', CacheRoutes);
    app.use('/api', paymentRouter);
    app.use('/api', duxplorerProxyRouter);
    app.use('/api/v1', statisticsRouter);
    app.use('/api/v1', auctionsRoutes);
    app.use('/api/v1', richlistRoutes);
    app.use(healthRouter);

    if (process.env.NODE_ENV === 'development') {
        console.log('Starting in development mode');
        const { createServer } = require('http');
        const { Server } = require('@colyseus/core');
        const basicAuth = require('express-basic-auth');
        const { monitor } = require('@colyseus/monitor');
        const { WebSocketTransport } = require('@colyseus/ws-transport');
        const FightRoom = require('./game/FightRoom').default;
        const MatchmakingRoom = require('./game/MatchmakingRoom').default;
        const GameApiRouter = require('./game/api/index').default;
        const DuckModel = require('./game/models/duck/index').default;

        const gameServer = new Server({
            transport: new WebSocketTransport({
                server: createServer(app),
            }),
        });
        const queues = [BullQueues.lapQueue, BullQueues.duckQueue];
        const bullBoard = BullBoard.getInstance(queues);

        DuckModel.UnlockAll();

        app.use('/api/game', GameApiRouter);
        app.use('/colyseus/monitor', basicAuth({ users: { monitor: '7Ld64Dyr9pd6kIZq' }, challenge: true }), monitor());
        console.log(`Colyseus monitor dashboard available at http://localhost:${port}/colyseus/monitor`);
        app.use(
            bullBoard.PATH,
            basicAuth({ users: { monitor: 'MjCh3cc4raokNYmO' }, challenge: true }),
            bullBoard.serverAdapter.getRouter(),
        );
        console.log(`Bull dashboard available at http://localhost:${port}${bullBoard.PATH}`);

        gameServer.define('MatchmakingRoom', MatchmakingRoom);
        gameServer.define('FightRoom', FightRoom);

        connectGameMongoose().then(
            () => {
                app.get('*', IndexRoutes);
                gameServer.listen(port).then(() => {
                    console.log(`Ducks backend at http://localhost:${port}`);
                });
            },
            (e) => {
                throw e;
            },
        );

        require('./game/bullmq/index');
        // balanceTest();
    } else {
        console.log('Starting in production mode');
        connectGameMongoose().catch(console.error);
        app.get('*', IndexRoutes);
        Sentry.setupExpressErrorHandler(app);
        app.listen(port, () => {
            console.log(`Ducks backend prd at http://localhost:${port}`);
        });
    }
};

export default startApp;
