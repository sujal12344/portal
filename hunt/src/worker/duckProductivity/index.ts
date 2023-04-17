import 'dotenv-flow/config';

import { mongoService } from '../../database';

import { AggregateDuckProductivityQueue } from './AggregateDuckGenotypesWorkerQueue';

const JOB_PARAMS = null;

mongoService.connectMongoose().then(() => AggregateDuckProductivityQueue.add(JOB_PARAMS));
