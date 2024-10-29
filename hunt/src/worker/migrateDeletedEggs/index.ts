import 'dotenv-flow/config';
import { mongoService } from '../../database';
import { log } from '../../utils';
import SyncRopedEggsWorker from './MigrateDeletedEggsWorker';

mongoService
    .connectMongoose()
    .then(SyncRopedEggsWorker)
    .then(
        () => log('Migrate deleted eggs started'),
        (e) => log('[ERROR][MIGRATE DELETED EGG]', e),
    );
