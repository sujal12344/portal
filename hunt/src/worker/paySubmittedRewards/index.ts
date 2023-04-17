import 'dotenv-flow/config';
import PaySubmittedRewardsWorker from './PaySubmittedRewardsWorker';
import { mongoService } from '../../database';
import { log } from '../../utils';

mongoService
    .connectMongoose()
    .then(PaySubmittedRewardsWorker)
    .then(
        () => log('Pay Submitted Rewards Worker started'),
        (e) => log('[ERROR][PAY SUBMITTED REWARDS]', e),
    );
