import './sentry';
import 'dotenv-flow/config';
import startApp from './app';
import startCronJobs from './cron';
import migrateDb from './migration';
// import paymentService from './services/PaymentService';

process.on('unhandledRejection', (reason: any, p) => {
    // eslint-disable-next-line no-console
    console.log('Unhandled Rejection at: Promise', p, 'reason:', reason, 'stack', reason.stack);
    // application specific logging, throwing an error, or other logic here
});

if (!process.env.LOCAL_PROD) {
    migrateDb()
        .then(() =>
            Promise.all([
                startCronJobs(),
                // paymentService.init()
            ]),
        )
        .then(startApp);
} else {
    startApp();
}
