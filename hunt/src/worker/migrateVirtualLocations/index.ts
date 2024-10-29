import 'dotenv-flow/config';
import { mongoService } from '../../database';
import { log } from '../../utils';
import MigrateVirtualLocation from './MigrateVirtualLocationsWorker';

mongoService
    .connectMongoose()
    .then(MigrateVirtualLocation)
    .then(
        () => log('Migrate virtual locations started'),
        (e) => log('[ERROR][MIGRATE VIRTUAL LOCATIONS]', e),
    );
