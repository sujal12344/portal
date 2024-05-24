import connectMongoose from '../../cache-common/mongo-service';

import { log } from './services/logger';
import continuosProcesses from './sync/continuous-processes';

process.on('unhandledRejection', (reason, p) => {
    // @ts-expect-error auto-switched from ts-ignore
    log('Unhandled Rejection at: Promise', p, 'reason:', reason, 'stack', reason.stack);
});

connectMongoose().then(continuosProcesses);
