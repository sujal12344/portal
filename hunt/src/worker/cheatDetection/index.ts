import 'dotenv-flow/config';
import { mongoService } from '../../database';
import { log } from '../../utils';
import CheatDetectionWorker from './CheatDetectionWorker';

mongoService
    .connectMongoose()
    .then(CheatDetectionWorker)
    .then(
        () => log('Cheat detection started'),
        (e) => log('[ERROR][CHEAT DETECTION]', e),
    );
