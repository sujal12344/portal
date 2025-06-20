import { address as getAddressFromKey, MAIN_NET_CHAIN_ID, TEST_NET_CHAIN_ID } from '@waves/ts-lib-crypto';
import 'dotenv-flow/config';
import * as https from 'https';
import * as uws from 'uWebSockets.js';
import './LoggerService';
import sentryLoggerService from './LoggerService';

import adminService from './AdminService';
import appConfigService from './AppConfigService';
import boostersService from './BoostersService';
import huntService from './HuntService';
import petsService from './PetsService';
import rewardsService from './RewardsService';
import shotsService from './ShotsService';
import statsService from './StatsService';
import userService from './UserService';
import userSettingsService from './UserSettingsService';
import { IAuthorization, ICheat, ISocialNetwork, IUserSettings, TOpenEggRequest } from './config/types';
import accountBoostersStorage from './contracts-storages/account-boosters';
import babyDucksStorage from './contracts-storages/baby-ducks';
import { getAuthParams, getDateParams } from './domain/auth';
import { createServer, errorResponse, imageResponse, imageStreamResponse, jsonResponse } from './domain/server-helpers';
import { getAppVersion } from './domain/versions';
import ducksEndpointServices, { DuckLike } from './endpoint-services/DucksEndpointServices';
import statsEndpointServices from './endpoint-services/StatsEndpointServices';
import websocketsHandlers from './endpoint-services/WebsocketsHandlers';
import {
    addressGuardMiddleware,
    adminAuthGuardMiddleware,
    antiCheatGuardMiddleware,
    authGuardMiddleware,
    playAbilityMiddleware,
} from './middlewares/auth';
import { jsonBodyParser } from './middlewares/parsers';
import detectionService from './services/gesture-detection';
import huntConfigsService from './services/hunt-configs';
import marketplaceService from './services/marketplace';
import ropeService from './services/rope';
import { checkDBConnection, checkServiceHealth, isDevEnv, isStageEnv, log, parseIntParam } from './utils';
import apiService from './ApiService';
import userLocationsRepository from './repository/user-locations';

const server = createServer();

server.ws('/live', {
    /* There are many common helper features */
    idleTimeout: 32,
    maxBackpressure: 1024,
    maxPayloadLength: 512,
    compression: uws.DEDICATED_COMPRESSOR_3KB,
    message: async (ws, message, isBinary) => {
        try {
            const result = await websocketsHandlers.handleMessage(message);

            ws.send(JSON.stringify(result), isBinary, true);
        } catch (error: unknown) {
            if (error instanceof Error) {
                log('[ERROR][WS]', error);
                sentryLoggerService.captureException(error);
            }
        }
    },
});

server.get('/ping', (context, res) => res.writeStatus('200 OK').writeHeader('IsAlive', 'Yes').end('Pong!'));

server.post(
    '/api/v1/shot',
    jsonBodyParser<{ eggId: string; imageBase64: string; hadSalt?: boolean }>(),
    async (context, res, resolve) => {
        const {
            body: { hadSalt, imageBase64, eggId },
        } = context;
        try {
            const result = await shotsService.uploadShot(eggId, imageBase64, hadSalt ?? true);
            resolve(jsonResponse('200 OK', result));
        } catch (e) {
            log('[ERROR][TAKE SHOT]', e);
            resolve(jsonResponse('200 OK', {}));
            // resolve(errorResponse(e));
        }
    },
);

server.get('/api/v1/address/:address/ducks/all', addressGuardMiddleware, async (context, res, resolve) => {
    const { address } = context.params;

    try {
        const ducks = await ducksEndpointServices.getDucksOnAddress(address);

        resolve(jsonResponse('200 OK', ducks));
    } catch (e) {
        log('[ERROR][GET DUCKS]', address, e);
        resolve(errorResponse(e));
    }
});

server.get('/api/v1/address/:address/stats', addressGuardMiddleware, async (context, res, resolve) => {
    const { address } = context.params;
    const deviceId = context.query.get('deviceId') ?? undefined;

    try {
        const result = await statsEndpointServices.getStatsForAddress(address, deviceId);

        resolve(jsonResponse('200 OK', result));
    } catch (e) {
        log('[ERROR][GET STATS]', address, e);
        resolve(errorResponse(e));
    }
});

server.get('/api/v1/address/:address/last-location', addressGuardMiddleware, async (context, res, resolve) => {
    const { address } = context.params;
    const deviceId = context.query.get('deviceId') ?? undefined;

    try {
        const result = await userLocationsRepository.getUserLastLocation(address, deviceId);

        resolve(jsonResponse('200 OK', result));
    } catch (e) {
        log('[ERROR][GET STATS]', address, e);
        resolve(errorResponse(e));
    }
});

server.get('/api/v1/devices/:deviceId/stats', async (context, res, resolve) => {
    const { deviceId } = context.params;

    try {
        const result = await statsEndpointServices.getStatsForDevice(deviceId);

        resolve(jsonResponse('200 OK', result));
    } catch (e) {
        log('[ERROR][GET STATS]', deviceId, e);
        resolve(errorResponse(e));
    }
});

server.get('/api/v1/address/:address/settings', addressGuardMiddleware, async (context, res, resolve) => {
    const { address } = context.params;
    const deviceId = context.query.get('deviceId') ?? undefined;

    try {
        const result = await userSettingsService.getUserSettings({ address, deviceId });

        resolve(jsonResponse('200 OK', result));
    } catch (e) {
        log('[ERROR][GET SETTINGS]', address, e);
        resolve(errorResponse(e));
    }
});

server.get('/api/v1/address/:address/range', addressGuardMiddleware, async (context, res, resolve) => {
    const { address } = context.params;

    try {
        const baseRange = appConfigService.getEggOpeningDistance();
        const range = await appConfigService.getEggOpeningDistanceWithBoosts(address);

        resolve(jsonResponse('200 OK', { baseRange: baseRange, range: range }));
    } catch (e) {
        log('[ERROR][GET SETTINGS]', address, e);
        resolve(errorResponse(e));
    }
});

server.get('/api/v1/devices/:deviceId/settings', async (context, res, resolve) => {
    const { deviceId } = context.params;

    try {
        const result = await userSettingsService.getUserSettings({ deviceId });

        resolve(jsonResponse('200 OK', result));
    } catch (e) {
        log('[ERROR][GET SETTINGS]', deviceId, e);
        resolve(errorResponse(e));
    }
});

server.patch(
    '/api/v1/address/:address/settings',
    addressGuardMiddleware,
    jsonBodyParser<IAuthorization & Partial<IUserSettings>>(),
    async (context, res, resolve) => {
        const { address } = context.params;
        const deviceId = context.query.get('deviceId') ?? undefined;
        const { body } = context;

        const user = {
            address,
            deviceId,
            auth: {
                publicKey: body.publicKey,
                signature: body.signature,
                timestamp: body.timestamp,
            },
        };
        try {
            await userSettingsService.updateSettings(user, body);
            resolve(jsonResponse('200 OK', { status: 'Success' }));
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } catch (e: any) {
            log('[ERROR][PATCH SETTINGS]', address, e);
            sentryLoggerService.captureException(e, {
                extra: {
                    message: e?.message?.toString() ?? `Cannot update settings...`,
                    settings: body,
                },
            });
            resolve(errorResponse(e));
        }
    },
);

server.patch(
    '/api/v1/devices/:deviceId/settings',
    jsonBodyParser<Partial<IUserSettings>>(),
    async (context, res, resolve) => {
        const { deviceId } = context.params;
        const { body } = context;
        const user = { deviceId };

        try {
            await userSettingsService.updateLoggedOutSettings(user, body);
            resolve(jsonResponse('200 OK', { status: 'Success' }));
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } catch (e: any) {
            log('[ERROR][PATCH SETTINGS]', deviceId, e);
            sentryLoggerService.captureException(e, {
                extra: {
                    message: e?.message?.toString() ?? `Cannot update settings...`,
                    settings: body,
                },
            });
            resolve(errorResponse(e));
        }
    },
);

// TODO: DELETE THIS SHIT AFTER MOBILE APP RELEASE
server.post(
    '/api/v1/address/:address/settings',
    addressGuardMiddleware,
    jsonBodyParser<IAuthorization & Partial<IUserSettings>>(),
    async (context, res, resolve) => {
        const { address } = context.params;
        const deviceId = context.query.get('deviceId') ?? undefined;
        const { body } = context;

        const user = {
            address,
            deviceId,
            auth: {
                publicKey: body.publicKey,
                signature: body.signature,
                timestamp: body.timestamp,
            },
        };
        try {
            await userSettingsService.updateSettings(user, body);
            resolve(jsonResponse('200 OK', { status: 'Success' }));
            //eslint-disable-next-line @typescript-eslint/no-explicit-any
        } catch (e: any) {
            log('[ERROR][PATCH SETTINGS]', address, e);
            sentryLoggerService.captureException(e, {
                extra: {
                    message: e?.message?.toString() ?? `Cannot update settings...`,
                    settings: body,
                },
            });
            resolve(errorResponse(e));
        }
    },
);

// TODO: DELETE THIS SHIT AFTER MOBILE APP RELEASE
server.post(
    '/api/v1/devices/:deviceId/settings',
    jsonBodyParser<Partial<IUserSettings>>(),
    async (context, res, resolve) => {
        const { deviceId } = context.params;
        const { body } = context;
        const user = { deviceId };

        try {
            await userSettingsService.updateLoggedOutSettings(user, body);
            resolve(jsonResponse('200 OK', { status: 'Success' }));
            //eslint-disable-next-line @typescript-eslint/no-explicit-any
        } catch (e: any) {
            log('[ERROR][PATCH SETTINGS]', deviceId, e);
            sentryLoggerService.captureException(e, {
                extra: {
                    message: e?.message?.toString() ?? `Cannot update settings...`,
                    settings: body,
                },
            });
            resolve(errorResponse(e));
        }
    },
);

/**
 * @deprecated
 */
server.get('/api/v1/ducks/:duckId', async (context, res, resolve) => {
    const { duckId } = context.params;

    try {
        const duck = await ducksEndpointServices.getOne(duckId);
        resolve(jsonResponse('200 OK', duck));
    } catch (e) {
        log('[ERROR][GET DUCK]', duckId, e);
        resolve(errorResponse(e));
    }
});

/**
 * @deprecated
 */
server.get('/api/v1/ducks/:duckId/stats', async (context, res, resolve) => {
    const { duckId } = context.params;

    try {
        const duck = await ducksEndpointServices.getOneWithStats(duckId);

        resolve(jsonResponse('200 OK', duck));
    } catch (e) {
        log('[ERROR][GET DUCK STATS]', duckId, e);
        resolve(errorResponse(e));
    }
});

/**
 * @deprecated
 */
server.get('/api/v1/users/:address/ducks', addressGuardMiddleware, async (context, _, resolve) => {
    const { address } = context.params;
    try {
        const data = await userService.getLockedDucks(address);

        resolve(jsonResponse('200 OK', data));
    } catch (e) {
        log("[ERROR][GET USER'S LOCKED DUCKS]", address, e);
        resolve(errorResponse(e));
    }
});

server.get('/api/v2/ducks/:duckId', async (context, res, resolve) => {
    const { duckId } = context.params;

    try {
        const duck = await ducksEndpointServices.getOneV2(duckId);
        resolve(jsonResponse('200 OK', duck));
    } catch (e) {
        log('[ERROR][GET DUCK]', duckId, e);
        resolve(errorResponse(e));
    }
});

server.get('/api/v2/ducks/:duckId/stats', async (context, res, resolve) => {
    const { duckId } = context.params;

    try {
        const duck = await ducksEndpointServices.getOneWithStatsV2(duckId);

        resolve(jsonResponse('200 OK', duck));
    } catch (e) {
        log('[ERROR][GET DUCK STATS]', duckId, e);
        resolve(errorResponse(e));
    }
});

server.post('/api/v1/ducks/stats', jsonBodyParser<{ ducks: DuckLike[] }>(), async (context, res, resolve) => {
    const { body } = context;

    try {
        const ducksWithParams = await ducksEndpointServices.injectHuntParams(body.ducks);
        resolve(jsonResponse('200 OK', ducksWithParams));
    } catch (e) {
        log('[ERROR][GET DUCK HUNT PARAMS]', e);
        resolve(errorResponse(e));
    }
});

server.post('/api/v1/open', playAbilityMiddleware, jsonBodyParser<TOpenEggRequest>(), async (context, res, resolve) => {
    const { body } = context;
    try {
        const version = getAppVersion(context);

        const result = await rewardsService.openEgg(body, version);
        resolve(
            jsonResponse('200 OK', {
                ...result,
                amount: result.amount * result.multiplier,
            }),
        );
        //eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (e: any) {
        log('[ERROR][OPEN EGG]', e, body);
        sentryLoggerService.captureException(e, {
            extra: {
                message: `Cannot open EGG: ${e?.message?.toString()}`,
                openEggRequest: body,
            },
        });
        resolve(errorResponse(e));
    }
});

server.get('/api/v1/rope/egg/price/:eggId/:address', addressGuardMiddleware, async (context, res, resolve) => {
    const { address, eggId } = context.params;

    try {
        const { ropePrice, ropeStatus, distance } = await ropeService.getRopePrice(eggId, address);

        resolve(jsonResponse('200 OK', { ropePrice, ropeStatus, distance }));
    } catch (e) {
        log('[ERROR][ROPE EGG]', address, e);
        resolve(errorResponse(e));
    }
});

server.get('/api/v1/feed/limit/:address', addressGuardMiddleware, async (context, res, resolve) => {
    const { address } = context.params;

    try {
        if (isDevEnv() || isStageEnv()) {
            const limit = appConfigService.getDevFeedLimitAmount();

            if (limit) {
                return resolve(jsonResponse('200 OK', { limit }));
            }
        }

        const feedLimitActiveRewardMultiplier = appConfigService.getFeedLimitActiveRewardMultiplier();
        const feedLimitPassiveRewardMultiplier = appConfigService.getFeedLimitPassiveRewardMultiplier();
        const additionalSpice = accountBoostersStorage.getAdditionalFeedLimit(address) * 1e8;
        const fedAmount = babyDucksStorage.getUserFedAmount(address);
        const earnedSpiceAmount = await statsService.getTotalEarnedSpiceActiveAndPassive(address);

        const limit =
            feedLimitActiveRewardMultiplier * earnedSpiceAmount.active +
            Math.round(feedLimitPassiveRewardMultiplier * earnedSpiceAmount.passive) -
            fedAmount +
            additionalSpice;

        resolve(jsonResponse('200 OK', { limit }));
    } catch (e) {
        log('[ERROR][GET FEED LIMIT]', address, e);
        resolve(errorResponse(e));
    }
});

server.get('/api/v1/leaderboard', async (context, res, resolve) => {
    const level = parseIntParam(context.query.get('level'));
    const limit = parseIntParam(context.query.get('limit'));
    const socialNetwork = context.query.get('socialNetwork');

    try {
        const users = await userService.getLeaderboard({ level, limit, socialNetwork });

        resolve(jsonResponse('200 OK', { users }));
    } catch (e) {
        log('[ERROR][GET LEADERBOARD]', e);
        resolve(errorResponse(e));
    }
});

server.get('/api/v1/ducks/:duckId/unlock-requests', async (context, res, resolve) => {
    const { duckId } = context.params;

    try {
        const isAllowed = await huntService.isUnlockAllowed(duckId);
        resolve(jsonResponse('200 OK', { isAllowed }));
    } catch (e) {
        log('[ERROR][GET DUCK UNLOCK]', duckId, e);
        resolve(errorResponse(e));
    }
});

server.post('/api/v1/ducks/:duckId/unlock-requests', antiCheatGuardMiddleware, async (context, res, resolve) => {
    const auth = getAuthParams(context);
    const { duckId } = context.params;
    const chain =
        process.env.NODE_ENV === 'production' || process.env.LOCAL_PROD ? MAIN_NET_CHAIN_ID : TEST_NET_CHAIN_ID;

    try {
        if (!auth.publicKey) {
            console.error('Public key is not defined');
            return resolve(errorResponse({ status: '400 Bad Request', message: 'Public key is not defined' }));
        }
        const address = getAddressFromKey({ publicKey: auth.publicKey }, chain);
        await huntService.unlockRequest(duckId, address);

        resolve(jsonResponse('200 OK', { status: 'Success' }));
    } catch (e) {
        log('[ERROR][UNLOCK DUCK]', duckId, e);
        resolve(errorResponse(e));
    }
});

server.get('/api/v1/config', async (context, res, resolve) => {
    try {
        const configs = await huntConfigsService.getConfigs();

        resolve(jsonResponse('200 OK', configs));
    } catch (e) {
        log('[ERROR][GET CONFIGS]', e);
        resolve(errorResponse(e));
    }
});

server.get('/api/v1/users/:address', addressGuardMiddleware, async (context, res, resolve) => {
    const { address } = context.params;

    try {
        const data = await userService.getUserInfo(address);

        resolve(jsonResponse('200 OK', data));
    } catch (e) {
        log('[ERROR][GET USER BY ADDRESS]', address, e);
        resolve(errorResponse(e));
    }
});

server.post(
    '/api/v1/users',
    authGuardMiddleware,
    jsonBodyParser<{ address: string; deviceId: string }>(),
    async (context, res, resolve) => {
        const { address, deviceId } = context.body;

        try {
            const user = await userService.createAppUser(address, deviceId);

            resolve(jsonResponse('200 OK', user));
        } catch (e) {
            log('[ERROR][CREATE USER]', address, e);
            resolve(errorResponse(e));
        }
    },
);

server.get('/api/v1/users/:address/skills', addressGuardMiddleware, async (context, res, resolve) => {
    const { address } = context.params;

    try {
        const [upgradePoints, skills] = await Promise.all([
            userService.getUpgradePoints(address),
            userService.getActivatedSkills(address),
        ]);

        resolve(
            jsonResponse('200 OK', {
                ...skills,
                upgradePoints,
            }),
        );
    } catch (e) {
        log('[ERROR][GET ACTIVE SKILLS]', address, e);
        resolve(errorResponse(e));
    }
});

server.post(
    '/api/v1/users/:address/skills',
    addressGuardMiddleware,
    jsonBodyParser<{ skillId: string }>(),
    async (context, res, resolve) => {
        const { address } = context.params;
        const { skillId } = context.body;

        try {
            const result = await userService.activateSkill(address, skillId);

            resolve(jsonResponse('200 OK', result));
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } catch (e: any) {
            log('[ERROR][ACTIVATE SKILL]', address, skillId, e);
            sentryLoggerService.captureException(e, {
                extra: {
                    message: e?.message?.toString() ?? 'Cannot activate skill',
                    userAddress: address,
                    skillId,
                },
            });
            resolve(errorResponse(e));
        }
    },
);

server.post('/api/v1/users/:address/check-liveness', addressGuardMiddleware, async (context, res, resolve) => {
    const { address } = context.params;

    try {
        const result = await detectionService.checkLiveness(address);

        resolve(jsonResponse('200 OK', result));
    } catch (e) {
        log('[ERROR][CHECK LIVENESS]', address, e);
        resolve(errorResponse(e));
    }
});

server.post(
    '/api/v1/gestures-detection',
    authGuardMiddleware,
    jsonBodyParser<{ address: string; imageBase64: string; hadSalt?: boolean }>(),
    async (context, res, resolve) => {
        const { address, imageBase64, hadSalt } = context.body;

        try {
            const result = await detectionService.verifyLiveness(address, imageBase64, hadSalt ?? true);

            if (result.status === 'ok') {
                await shotsService.uploadLivenessShot(address, imageBase64);
            }

            resolve(jsonResponse('200 OK', result));
        } catch (e) {
            log('[ERROR][GESTURES DETECTION]', address, e);
            resolve(errorResponse(e));
        }
    },
);

server.post(
    '/api/v1/users/:address/socials',
    authGuardMiddleware,
    jsonBodyParser<ISocialNetwork>(),
    async (context, res, resolve) => {
        const { address } = context.params;
        const body = context.body;

        try {
            const socials = await userService.addSocialNetwork(address, body);

            resolve(jsonResponse('200 OK', socials));
        } catch (e) {
            log('[ERROR][ADD SOCIALS]', address, e);
            resolve(errorResponse(e));
        }
    },
);

server.get('/api/v1/marketplace', async (_, __, resolve) => {
    try {
        const ducks = await marketplaceService.getDucks();

        resolve(jsonResponse('200 OK', ducks));
    } catch (e) {
        log('[ERROR][GET MARKETPLACE]', e);
        resolve(errorResponse(e));
    }
});

server.get('/api/v2/users/:address/ducks', addressGuardMiddleware, async (context, _, resolve) => {
    const { address } = context.params;
    try {
        const data = await apiService.getHuntDucks(address);

        resolve(jsonResponse('200 OK', data));
    } catch (e) {
        log("[ERROR][GET USER'S LOCKED DUCKS]", address, e);
        resolve(errorResponse(e));
    }
});

server.get('/api/v1/pets/:address', addressGuardMiddleware, async (context, _, resolve) => {
    const { address } = context.params;

    try {
        const data = await petsService.getPetsBonusses(address);

        resolve(jsonResponse('200 OK', { data }));
    } catch (e) {
        log("[ERROR][GET USER'S LOCKED DUCKS]", address, e);
        resolve(errorResponse(e));
    }
});

const startServer = (): Promise<void> => {
    const port = process.env.PORT || 9001;

    return new Promise((resolve) => {
        server.listen(typeof port === 'string' ? parseInt(port) : port, (listenSocket) => {
            if (listenSocket) {
                log('Listening to port', port);
                resolve();
            }
            // SyncRopedEggsWorker();
        });
    });
};

/************************************************************************************************
 * Admin Routes
 ****************/

server.get('/api/v1/shot/:eggId', adminAuthGuardMiddleware, async (context, res, resolve) => {
    const { eggId } = context.params;

    try {
        const url = await shotsService.getShotUrl(eggId);

        https.get(url, (stream) => resolve(imageStreamResponse(stream)));
    } catch (e) {
        log('[ERROR][GET SHOT]', e);
        resolve(imageResponse('404 Not Found'));
    }
});

server.get('/api/v1/devices/:deviceId/deleted-eggs', adminAuthGuardMiddleware, async (context, res, resolve) => {
    const { deviceId } = context.params;

    try {
        const result = await adminService.getDeletedEggsByDevice(deviceId);

        resolve(jsonResponse('200 OK', result));
    } catch (e) {
        log('[ERROR][GET DELETED EGGS]', deviceId, e);
        resolve(errorResponse(e));
    }
});

server.get('/api/v1/address/:address/deleted-eggs', adminAuthGuardMiddleware, async (context, res, resolve) => {
    const { address } = context.params;

    try {
        const result = await adminService.getDeletedEggsByAddress(address);

        resolve(jsonResponse('200 OK', result));
    } catch (e) {
        log('[ERROR][GET DELETED EGGS]', address, e);
        resolve(errorResponse(e));
    }
});

server.get('/api/v1/devices/:deviceId/eggs', adminAuthGuardMiddleware, async (context, res, resolve) => {
    const { deviceId } = context.params;

    try {
        const result = await adminService.getOpenedEggsByDevice(deviceId);

        resolve(jsonResponse('200 OK', result));
    } catch (e) {
        log('[ERROR][GET OPENED EGGS]', deviceId, e);
        resolve(errorResponse(e));
    }
});

server.get('/api/v1/address/:address/eggs', adminAuthGuardMiddleware, async (context, res, resolve) => {
    const { address } = context.params;
    const params = {
        userAddress: address,
        ...getDateParams(context),
    };

    try {
        const result = await adminService.getOpenedEggsByAddress(params);

        resolve(jsonResponse('200 OK', result));
    } catch (e) {
        log('[ERROR][GET OPENED EGGS]', address, e);
        resolve(errorResponse(e));
    }
});

server.get('/api/v1/caught-eggs', adminAuthGuardMiddleware, async (context, res, resolve) => {
    const userAddress = context.query.get('userAddressOrDeviceId') ?? undefined;

    const params = {
        userAddress,
        ...getDateParams(context),
    };

    try {
        const result = await adminService.getOpenedEggsByAddressByPeriod(params);

        resolve(jsonResponse('200 OK', result));
    } catch (e) {
        log('[ERROR][GET CAUGHT EGGS]', userAddress, e);
        resolve(errorResponse(e));
    }
});

server.get('/api/v1/caught-eggs/calendar', adminAuthGuardMiddleware, async (context, res, resolve) => {
    const params = getDateParams(context);

    try {
        const result = await adminService.getOpenedEggsCalendar(params);

        resolve(jsonResponse('200 OK', result));
    } catch (e) {
        log('[ERROR][GET CAUGHT EGGS CALENDAR]', e);
        resolve(errorResponse(e));
    }
});

server.get('/api/v1/opened-eggs/calendar', async (context, res, resolve) => {
    const params = getDateParams(context);

    try {
        const result = await adminService.getOpenedEggsCalendar(params);

        resolve(jsonResponse('200 OK', result));
    } catch (e) {
        log('[ERROR][GET CAUGHT EGGS CALENDAR]', e);
        resolve(errorResponse(e));
    }
});

server.get('/api/v1/egg-reward/:date', adminAuthGuardMiddleware, async (context, res, resolve) => {
    const { date } = context.params;

    try {
        const result = await adminService.getEggReward(date);

        resolve(jsonResponse('200 OK', result));
    } catch (e) {
        log('[ERROR][GET EGG REWARDS]', date, e);
        resolve(errorResponse(e));
    }
});

server.get('/api/v1/egg-reward', adminAuthGuardMiddleware, async (context, res, resolve) => {
    const params = getDateParams(context);

    try {
        const result = await adminService.getEggRewardMonthly(params);

        resolve(jsonResponse('200 OK', result));
    } catch (e) {
        log('[ERROR][GET EGG REWARDS]', params, e);
        resolve(errorResponse(e));
    }
});

server.post(
    '/api/v1/block-user',
    adminAuthGuardMiddleware,
    jsonBodyParser<{ cheat: ICheat; date: string }>(),
    async (context, res, resolve) => {
        const { cheat, date } = context.body;

        try {
            await adminService.blockUser(cheat, cheat.reason, date);

            resolve(jsonResponse('200 OK', { status: 'Success' }));
        } catch (e) {
            log('[ERROR][BLOCK USER]', cheat.userAddress, e);
            resolve(errorResponse(e));
        }
    },
);

server.post(
    '/api/v1/unblock-user',
    adminAuthGuardMiddleware,
    jsonBodyParser<{ userAddress: string; date: string }>(),
    async (context, res, resolve) => {
        const { userAddress, date } = context.body;

        try {
            await adminService.unblockUser(userAddress, date);

            resolve(jsonResponse('200 OK', { status: 'Success' }));
        } catch (e) {
            log('[ERROR][UNBLOCK USER]', userAddress, e);
            resolve(errorResponse(e));
        }
    },
);

server.get('/api/v1/user-info/:address', adminAuthGuardMiddleware, async (context, res, resolve) => {
    const { address } = context.params;

    try {
        const result = await adminService.getUserInfo(address);

        resolve(jsonResponse('200 OK', result));
    } catch (e) {
        log('[ERROR][GET USER INFO]', address, e);
        resolve(errorResponse(e));
    }
});

server.post(
    '/api/v1/remove-submit-cheat',
    adminAuthGuardMiddleware,
    jsonBodyParser<{ userAddress: string }>(),
    async (context, res, resolve) => {
        const { userAddress } = context.body;

        try {
            await adminService.removeSubmittedCheat(userAddress);

            resolve(jsonResponse('200 OK', { status: 'Success' }));
        } catch (e) {
            log('[ERROR][REMOVE SUBMITTED CHEATS]', userAddress, e);
            resolve(errorResponse(e));
        }
    },
);

server.post(
    '/api/v1/pay-user-rewards',
    adminAuthGuardMiddleware,
    jsonBodyParser<{ userAddress: string }>(),
    async (context, res, resolve) => {
        const { userAddress } = context.body;

        try {
            await adminService.payUserRewards(userAddress);

            resolve(jsonResponse('200 OK', { status: 'Success' }));
        } catch (e) {
            log('[ERROR][PAY USER REWARDS]', userAddress, e);
            resolve(errorResponse(e));
        }
    },
);

server.post(
    '/api/v1/pay-all-users-rewards',
    adminAuthGuardMiddleware,
    jsonBodyParser<{ userAddress: string }>(),
    async (context, res, resolve) => {
        try {
            await adminService.payAllUsersRewards();

            resolve(jsonResponse('200 OK', { status: 'Success' }));
        } catch (e) {
            log('[ERROR][PAY ALL USER REWARDS]', e);
            resolve(errorResponse(e));
        }
    },
);

server.post(
    '/api/v1/submit-reward',
    adminAuthGuardMiddleware,
    jsonBodyParser<{ date: string }>(),
    async (context, res, resolve) => {
        const publicKey = context.query.get('k');
        if (!publicKey) {
            console.error('Public key is not defined');
            return resolve(errorResponse({ status: '400 Bad Request', message: 'Public key is not defined' }));
        }
        const address = getAddressFromKey({ publicKey });
        const { date } = context.body;

        try {
            await adminService.submitReward(address, date);

            resolve(jsonResponse('200 OK', { status: 'Success' }));
        } catch (e) {
            log('[ERROR][SUBMIT REWARD]', address, e);
            resolve(errorResponse(e));
        }
    },
);

server.post(
    '/api/v1/pay-reward',
    adminAuthGuardMiddleware,
    jsonBodyParser<{ huntEggRewardId: string }>(),
    async (context, res, resolve) => {
        const { huntEggRewardId } = context.body;

        try {
            await adminService.payReward(huntEggRewardId);

            resolve(jsonResponse('200 OK', { status: 'Success' }));
        } catch (e) {
            log('[ERROR][PAY REWARD]', huntEggRewardId, e);
            resolve(errorResponse(e));
        }
    },
);

server.get('/api/v1/admin/:address', adminAuthGuardMiddleware, async (context, res, resolve) => {
    const { address } = context.params;

    try {
        const isAdmin = await adminService.isAdmin(address);

        resolve(jsonResponse('200 OK', { isAdmin }));
    } catch (e) {
        log('[ERROR][GET ADMIN]', address, e);
        resolve(errorResponse(e));
    }
});

// TODO: rename the endpoint, we don't check for ducks
server.get('/api/v1/not-paid-users-with-ducks', adminAuthGuardMiddleware, async (context, res, resolve) => {
    try {
        const result = await adminService.getNotPaidUsersWithDucks();

        resolve(jsonResponse('200 OK', result));
    } catch (e) {
        log('[ERROR][GET NOT PAID USERS]', e);
        resolve(errorResponse(e));
    }
});

server.get('/api/v1/egg-reward-preview/:rewardId', async (context, res, resolve) => {
    try {
        const { rewardId } = context.params;

        const result = await rewardsService.getReward(rewardId);

        resolve(jsonResponse('200 OK', result));
    } catch (e) {
        log('[ERROR][GET EGG REWARD]', e);
        resolve(errorResponse(e));
    }
});

server.get('/health', async (context, res, resolve) => {
    try {
        const isDBConnected = checkDBConnection();
        const healthInfo = await checkServiceHealth({ name: 'Hunt', dependencies: {}, isDBConnected });
        resolve(jsonResponse('200 OK', healthInfo));
    } catch (err) {
        log('[ERROR][HEALTH]', err);
        resolve(errorResponse(err));
    }
});

server.get('/api/v1/address/:address/boosters', async (context, res, resolve) => {
    try {
        const { address } = context.params;

        const result = await boostersService.getUserBoosters(address);

        resolve(jsonResponse('200 OK', result));
    } catch (e) {
        log('[ERROR][GET EGG REWARD]', e);
        resolve(errorResponse(e));
    }
});

export default startServer;
