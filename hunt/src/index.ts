import 'dotenv-flow/config';
import appConfig from './AppConfigService';
import huntService from './HuntService';
import './LoggerService';
import loggerService, { SentryLoggingTags } from './LoggerService';
import accountBoostersStorage from './contracts-storages/account-boosters';
import babyDucksStorage from './contracts-storages/baby-ducks';
import duckCapacityStorage from './contracts-storages/duck-capacity';
import huntStorage from './contracts-storages/hunt';
import multipliersContractDataStorage from './contracts-storages/multipliers';
import ropeStorage from './contracts-storages/rope';
import { mongoService } from './database';
import startServer from './server';
import blockchainService from './services/blockchain';
import ducksInGameService from './services/ducks-in-game';
import detectionService from './services/gesture-detection';
import QueuedAccountsApi from './structures/QueuedAccountsApi';
import { isReadonly, log } from './utils';
import userSkillsStorage from './local-storages/user-skills';

process.on('unhandledRejection', (reason) => {
    // @ts-expect-error auto-switched from ts-ignore
    log('Unhandled Rejection at Promise. Reason:', reason?.toJSON ? reason.toJSON() : reason, 'stack', reason.stack);
});

const accountsApi = new QueuedAccountsApi();

if (isReadonly()) {
    log('Readonly mode enabled');
}

mongoService
    .connectMongoose()
    .then(() => {
        detectionService.init();
        return Promise.all([appConfig.init(), blockchainService.init()]);
    })
    .then(() => {
        return Promise.all([
            ducksInGameService.init(),
            userSkillsStorage.init(),
            duckCapacityStorage.init(accountsApi),
            ropeStorage.init(accountsApi),
            babyDucksStorage.init(accountsApi),
            huntStorage.init(accountsApi),
            accountBoostersStorage.init(accountsApi),
            multipliersContractDataStorage.init(accountsApi),
        ]);
    })
    .then(() => {
        if (process.env.LOCAL_PROD) {
            log('Started locally, so hunt service will not run');
            return;
        }
        log('Starting hunt service');
        return huntService
            .start()
            .then(() => {
                log(`Hunt service successfully started`);
            })
            .catch((e) => {
                log('[ERROR][HUNT SERVICE START]', e);
                loggerService.captureException(e, {
                    tags: {
                        [SentryLoggingTags.Hunt]: true,
                    },
                    extra: {
                        message: `[HUNT_SERVICE]: Cannot start hunt service`,
                    },
                });
            });
    })
    .then(startServer)
    .then(() => log('Service is running'));
