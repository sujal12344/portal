import connectMongoose from '../../cache-common/mongo-service';
import startServer from './server';

process.on('unhandledRejection', (reason, p) => {
    // @ts-expect-error auto-switched from ts-ignore
    console.log('Unhandled Rejection at: Promise', p, 'reason:', reason, 'stack', reason.stack);
    // application specific logging, throwing an error, or other logic here
});

connectMongoose().then(startServer);
