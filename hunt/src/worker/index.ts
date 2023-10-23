import 'dotenv-flow/config';
import CheatDetectionWorker from './cheatDetection/CheatDetectionWorker';
import PaySubmittedRewardsWorker from './paySubmittedRewards/PaySubmittedRewardsWorker';
import { CheatDetectionWorkerMaintainQueue, GetCheatsWorkerQueue } from './cheatDetection/CheatDetectionWorkerQueue';
import { AggregateDuckProductivityQueue } from './duckProductivity/AggregateDuckGenotypesWorkerQueue';
import { mongoService } from '../database';
import appConfig from '../AppConfigService';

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
