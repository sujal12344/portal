import 'dotenv-flow/config';
import MigrateVirtualLocation from './MigrateVirtualLocationsWorker';
import { mongoService } from '../../database';
import { log } from '../../utils';

mongoService
    .connectMongoose()
    .then(MigrateVirtualLocation)
    .then(
        () => log('Migrate virtual locations started'),
        (e) => log('[ERROR][MIGRATE VIRTUAL LOCATIONS]', e),
    );
