import 'dotenv-flow/config';
import CheatDetectionWorker from './CheatDetectionWorker';
import { mongoService } from '../../database';
import { log } from '../../utils';

mongoService
    .connectMongoose()
    .then(CheatDetectionWorker)
    .then(
        () => log('Cheat detection started'),
        (e) => log('[ERROR][CHEAT DETECTION]', e),
    );
