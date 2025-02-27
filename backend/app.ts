import cors from 'cors';
import express from 'express';
import * as path from 'path';

import { Canines, Ducks, Felines, Turtles } from '$shared/constants';

import * as Sentry from '@sentry/node';
import addressesRouter from './api/addresses';
import adminRouter from './api/admin';
import AnalyticsRoutes from './api/analytics/AnalyticsRoutes';
import announcementsRouter from './api/announcements';
import appConfigsRouter from './api/app-congigs';
import auctionsRoutes from './api/auctions';
import BlockchainRoutes from './api/blockchain/BlockchainRoutes';
import CacheRoutes from './api/cache/CacheRoutes';
import caninesRouter from './api/canines';
import CollectiveFarmsRoutes from './api/collective-farms/CollectiveFarmsRoutes';
import ducklingsRoutes from './api/ducklings';
import ducksRouter from './api/ducks';
import duxplorerProxyRouter from './api/duxplorer-proxy';
import EggRoutes from './api/egg/EggRoutes';
import featureFlagsRouter from './api/features';
import felinesRouter from './api/felines';
import healthRouter from './api/health/health';
import huntRouter from './api/hunt';
import ImageRoutes from './api/images/ImageRoutes';
import itemsRouter from './api/items';
import jobsRouter from './api/jobs';
import IndexRoutes from './api/landing/IndexPage';
import LapsDataRoutes from './api/laps/LapsDataRoutes';
import mutantsRouter from './api/mutants';
import paymentRouter from './api/payment';
import PaymentLogRoutes from './api/payment-log/PaymentLogRoutes';
import pricesRouter from './api/prices';
import eventsRouter from './api/qr-hunt';
import referralRouter from './api/referral';
import rentalDucksRouter from './api/rental-ducks';
import ScanServiceRoutes from './api/scan/ScanServiceRoutes';
import statisticsRouter from './api/statistics';
import transactionsRouter from './api/transactions';
import turtlesRouter from './api/turtles';
import userAnnouncementsRouter from './api/user-announcements';
import BullQueues from './game/bullmq/BullQueues';
import BullBoard from './game/bullmq/monitor/BullBoard';
import banRequests from './middlewares/ban-requests';
import connectGameMongoose from './models/game-mongo';
import eaglesRouter from './api/eagles';
import customLog from '$shared/utils/customLog';

const startApp = async (): Promise<void> => {
    const app = express();
    const port = Number(process.env.PORT) || 8000;

    app.use(banRequests);
    app.get(['/index.html', '/'], IndexRoutes);
    const staticPath = path.resolve(__dirname, '../../build/');
    app.use(cors({ allowedHeaders: '*', methods: '*', origin: '*' }));
    app.use(express.static(staticPath));

    app.use('/api/hunt', huntRouter);
    app.use('/api/v0', ScanServiceRoutes);
    app.use('/api/blockchain', BlockchainRoutes);
    app.use('/api/v1/duck-names', (req, res) => res.json(Ducks));
    app.use('/api/v1/turtle-names', (req, res) => res.json(Turtles));
    app.use('/api/v1/canine-names', (req, res) => res.json(Canines));
    app.use('/api/v1/feline-names', (req, res) => res.json(Felines));

    app.use('/api/v1', appConfigsRouter);
    app.use('/api/v1', announcementsRouter);
    app.use('/api/v1', userAnnouncementsRouter);
    app.use('/api', addressesRouter);
    app.use('/api', ducksRouter);
    app.use('/api', turtlesRouter);
    app.use('/api', mutantsRouter);
    app.use('/api', caninesRouter);
    app.use('/api', felinesRouter);
    app.use('/api', eaglesRouter);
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
    app.use(healthRouter);

    if (process.env.NODE_ENV === 'development') {
        customLog('Starting in development mode', 'brightGreen');
        const { createServer } = await import('http');
        const { Server } = await import('@colyseus/core');
        const basicAuth = (await import('express-basic-auth')).default;
        const { monitor } = await import('@colyseus/monitor');
        const { WebSocketTransport } = await import('@colyseus/ws-transport');
        const FightRoom = (await import('./game/FightRoom')).default;
        const MatchmakingRoom = (await import('./game/MatchmakingRoom')).default;
        const GameApiRouter = (await import('./game/api/index')).default;
        const DuckModel = (await import('./game/models/duck/index')).default;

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
        customLog(`Colyseus monitor dashboard available at http://localhost:${port}/colyseus/monitor`, 'green');
        app.use(
            bullBoard.PATH,
            basicAuth({ users: { monitor: 'MjCh3cc4raokNYmO' }, challenge: true }),
            bullBoard.serverAdapter.getRouter(),
        );
        customLog(`Bull dashboard available at http://localhost:${port}${bullBoard.PATH}`, 'green');

        gameServer.define('MatchmakingRoom', MatchmakingRoom);
        gameServer.define('FightRoom', FightRoom);

        connectGameMongoose().then(
            () => {
                app.get('*', IndexRoutes);
                gameServer.listen(port).then(() => {
                    customLog(`Ducks backend at http://localhost:${port}`, 'green');
                });
            },
            (e) => {
                throw e;
            },
        );

        await import('./game/bullmq/index');
        // balanceTest();
    } else {
        customLog('Starting in production mode', 'green');
        connectGameMongoose().catch(console.error);
        app.get('*', IndexRoutes);
        Sentry.setupExpressErrorHandler(app);
        app.listen(port, () => {
            customLog(`Ducks backend prd at http://localhost:${port}`, 'green');
        });
    }
};

export default startApp;
