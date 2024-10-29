import 'dotenv-flow/config';
import { mongoService } from '../../database';
import { log } from '../../utils';
import PaySubmittedRewardsWorker from './PaySubmittedRewardsWorker';

mongoService
    .connectMongoose()
    .then(PaySubmittedRewardsWorker)
    .then(
        () => log('Pay Submitted Rewards Worker started'),
        (e) => log('[ERROR][PAY SUBMITTED REWARDS]', e),
    );
