import connectMongoose from '../../cache-common/mongo-service';

import startServer from './server';
import { log } from './services/logger';

process.on('unhandledRejection', (reason, p) => {
    // @ts-expect-error auto-switched from ts-ignore
    log('Unhandled Rejection at: Promise', p, 'reason:', reason, 'stack', reason.stack);
});

connectMongoose().then(startServer);

console.log('Cache Writer HTTP Server started');
