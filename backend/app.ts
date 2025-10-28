import cors from 'cors';
import express, { Express } from 'express';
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
import banRequests from './middlewares/ban-requests';
import eaglesRouter from './api/eagles';
import allAnimalsRouter from './api/animals';
import marketRouter from './api/market';

const createApp = (): Express => {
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

    app.use('/api/v1', appConfigsRouter);
    app.use('/api/v1', announcementsRouter);
    app.use('/api/v1', userAnnouncementsRouter);
    app.use('/api', addressesRouter);
    app.use('/api/arkimals', allAnimalsRouter);
    app.use('/api', ducksRouter);
    app.use('/api', turtlesRouter);
    app.use('/api', mutantsRouter);
    app.use('/api', caninesRouter);
    app.use('/api', felinesRouter);
    app.use('/api', eaglesRouter);
    app.use('/api', itemsRouter);
    app.use('/api', ducklingsRoutes);
    app.use('/api', transactionsRouter);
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
    app.use('/api', marketRouter);
    app.use(healthRouter);

    // Catch-all route
    app.get('*', IndexRoutes);

    if (process.env.NODE_ENV !== 'development') {
        Sentry.setupExpressErrorHandler(app);
    }

    return app;
};

const startApp = async () => {
    const app = createApp();
    const port = process.env.PORT || 8000;

    if (process.env.NODE_ENV === 'development') {
        console.log('Starting in development mode');
        app.listen(port, () => {
            console.log(`dev backend at http://localhost:${port}`);
        });
    } else {
        console.log('Starting in production mode');
        app.listen(port, () => {
            console.log(`Arkimals backend prd at http://localhost:${port}`);
        });
    }

    return app;
};

// Export both for different use cases
export { createApp }; // For testing
export default startApp; // For production
