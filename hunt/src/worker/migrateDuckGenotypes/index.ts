import 'dotenv-flow/config';

import { mongoService } from '../../database';

import { MigrateDuckGenotypeQueue } from './MigrateDuckGenotypesWorkerQueue';

const MIGRATION_JOB_PARAMS = null;

mongoService.connectMongoose().then(() => MigrateDuckGenotypeQueue.add(MIGRATION_JOB_PARAMS));
