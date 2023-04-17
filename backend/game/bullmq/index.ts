import { log } from '$shared/services/log/logging';
import connectGameMongoose from '../../models/game-mongo';
import DuckWorker from './workers/DuckWorker';
import LapWorker from './workers/LapWorker';

connectGameMongoose()
    .then(async () => {
        await LapWorker.getInstance();
        await DuckWorker.getInstance();
    })
    .then(
        () => log('Game workers are listening'),
        (e) => console.error('Game worker error:', e),
    );
