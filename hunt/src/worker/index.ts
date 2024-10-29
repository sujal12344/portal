import 'dotenv-flow/config';
import appConfig from '../AppConfigService';
import { mongoService } from '../database';
import CheatDetectionWorker from './cheatDetection/CheatDetectionWorker';
import { CheatDetectionWorkerMaintainQueue, GetCheatsWorkerQueue } from './cheatDetection/CheatDetectionWorkerQueue';
import { AggregateDuckProductivityQueue } from './duckProductivity/AggregateDuckGenotypesWorkerQueue';
import PaySubmittedRewardsWorker from './paySubmittedRewards/PaySubmittedRewardsWorker';

(async () => {
    await mongoService.connectMongoose();
    await appConfig.init();
    await CheatDetectionWorker();
    await PaySubmittedRewardsWorker();

    CheatDetectionWorkerMaintainQueue.add(null, {
        repeat: '30 */12 * * *', // At 30 minutes past the hour, every 12 hours
    });
    GetCheatsWorkerQueue.add(null, {
        repeat: '45 */12 * * *', // At 45 minutes past the hour, every 12 hours
    });
    AggregateDuckProductivityQueue.add(null, {
        repeat: '0 0 1 * *', // every month
    });
})();
