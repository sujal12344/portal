import 'dotenv-flow/config';
import SyncRopedEggsWorker from './MigrateDeletedEggsWorker';
import { mongoService } from '../../database';
import { log } from '../../utils';

mongoService
    .connectMongoose()
    .then(SyncRopedEggsWorker)
    .then(
        () => log('Migrate deleted eggs started'),
        (e) => log('[ERROR][MIGRATE DELETED EGG]', e),
    );
