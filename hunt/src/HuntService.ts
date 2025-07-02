import { base58Encode, stringToBytes } from '@waves/ts-lib-crypto';
import {
    BlockchainUpdates,
    type BlockchainUpdated,
    type IUpdatesListener,
    type LogLevel,
    type _waves_events_BlockchainUpdated_Append,
} from 'waves-grpc-services-client';

import apiService from './ApiService';
import appConfigService from './AppConfigService';
import sentryLoggerService, { SentryLoggingTags } from './LoggerService';
import userService from './UserService';
import { configService } from './config/ConfigService';
import { IDuck, LocationTypesEnum } from './config/types';
import accountBoostersStorage from './contracts-storages/account-boosters';
import babyDucksStorage from './contracts-storages/baby-ducks';
import duckCapacityStorage from './contracts-storages/duck-capacity';
import huntStorage from './contracts-storages/hunt';
import multipliersContractDataStorage from './contracts-storages/multipliers';
import ropeStorage from './contracts-storages/rope';
import { transformDataEntryUpdates } from './domain/blockchain';
import { getMaxRadius, move } from './domain/locations';
import ducksStorage from './local-storages/ducks';
import rentalDucksStorage from './local-storages/rental-ducks';
import cheatsRepository from './repository/cheats';
import goldenEggRepository from './repository/golden-eggs';
import huntDucksRepository from './repository/hunt-ducks';
import blockchainService from './services/blockchain';
import ducksInGameService from './services/ducks-in-game';
import gameParamsServices from './services/game-params';
import userLocationsService from './services/user-locations';
import { AuthorizationException, RequestException } from './structures/exceptions';
import { BlockHeader, ContractDataUpdate } from './types';
import { getRandomInteger, getRandomValue, getTimeDiffInHours, log, measureTimeSpent, randomFromSeed } from './utils';
import userLocationsRepository from './repository/user-locations';
import { BoosterTypeEnum, TINSEL_LAY_AMOUNT } from './types/boosters';
import boostersRepository from './repository/boosters';
import rewardsService from './RewardsService';

const HUNT_DAPP_ADDRESS = configService.getValue('HUNT_DAPP');

const buBuilder = BlockchainUpdates.builder()
    .buAddress(configService.getValue('GRPC_URL'))
    .logLevel('error')
    .logFormat((level: LogLevel, ...args: unknown[]) => [
        `[${new Date().toISOString()}][${level.toUpperCase()}]`,
        ...args,
    ])
    .label('BU');

export class HuntService {
    async tick() {
        await this.updateDucksParams();
        await this.generateEggs();
        await this.generateEggVirtualLocations();
    }

    async start() {
        await this.tick();
        await this.subscribeToGRPC().catch((e) => {
            log('[ERROR][START GRPC STREAM]', e);
            sentryLoggerService.captureException(e, {
                tags: { [SentryLoggingTags.BU]: true },
                extra: {
                    message: `Cannot start gRPC stream listener for the height: ${blockchainService.currentHeight - 3}`,
                },
            });
        });
    }

    streamUpdateHandler = async (value: BlockchainUpdated) => {
        if (!value.height) {
            return;
        }
        if (value.update === 'append') {
            try {
                await this.parseUpdate(value.append);
            } catch (e) {
                sentryLoggerService.captureException(e, {
                    tags: { [SentryLoggingTags.BU]: true },
                    extra: {
                        update: value,
                        message: `[${SentryLoggingTags.BU}] Cannot process update`,
                    },
                });
            }
        }

        if (blockchainService.currentHeight < value.height) {
            log(`[${SentryLoggingTags.BU}] New height: ${value.height}, starting jobs`);
            blockchainService.currentHeight = value.height;
            await this.tick();
        }
    };

    async parseUpdate(append: _waves_events_BlockchainUpdated_Append | null | undefined) {
        if (append == null) {
            return;
        }
        let ducksShouldBeUpdated = false;
        await userService.processTransactionMetadata(append.transactions_metadata);

        const dataEntries =
            append.transaction_state_updates?.reduce(
                (acc: ContractDataUpdate[], item) =>
                    acc.concat(item.data_entries ? transformDataEntryUpdates(item.data_entries) : []),
                [],
            ) ?? [];

        duckCapacityStorage.parseUpdates(dataEntries);
        ropeStorage.parseUpdates(dataEntries);
        babyDucksStorage.parseUpdates(dataEntries);
        huntStorage.parseUpdates(dataEntries);
        accountBoostersStorage.parseUpdates(dataEntries);
        multipliersContractDataStorage.parseUpdates(dataEntries);
        rentalDucksStorage.parseUpdates(dataEntries);

        for (const { address } of dataEntries) {
            if (!address) {
                continue;
            }
            ducksShouldBeUpdated = ducksShouldBeUpdated || address === HUNT_DAPP_ADDRESS;
        }

        if (ducksShouldBeUpdated) {
            await ducksStorage.syncWithContract();
        }
    }

    async updateDucksParams() {
        const { start, logTime } = measureTimeSpent();
        start('[HUNT SERVICE] starting ducks params update');
        await ducksInGameService.updateLocations();
        logTime((spent) => ['[HUNT SERVICE] finished ducks params update in', spent.fromLast, 'seconds']);
    }

    private subscribeToGRPC(): Promise<IUpdatesListener> {
        const isMasterProcess = process.env.pm_id ? parseInt(process.env.pm_id, 10) === 1 : true;

        if (!isMasterProcess) {
            return;
        }

        return buBuilder
            .from(blockchainService.currentHeight - 3)
            .onData(this.streamUpdateHandler)
            .build()
            .start();
    }

    async generateEggsForDuck(duck: IDuck, blockchainEntropyHeader: BlockHeader) {
        try {
            const totalCapacity = await gameParamsServices.getDuckTotalCapacity(duck);
            const duckLaidEggs = await goldenEggRepository.getDuckLaidEggsCount(duck);
            if (totalCapacity - duckLaidEggs <= 0) {
                return;
            }
            const laidLast24h = await goldenEggRepository.getDuckLaidEggsLast24h(duck);
            const duckProductivityPerDay = await gameParamsServices.getDuckDailyLimit(duck);
            if (duckProductivityPerDay - laidLast24h.length <= 0) {
                return;
            }
            const timeCoefficient =
                laidLast24h.length === 0 ? 0.5 : getTimeDiffInHours(laidLast24h[0].createdAt, new Date()) / (24 * 2);
            const layProbability =
                ((duckProductivityPerDay - laidLast24h.length) / (duckProductivityPerDay + 1)) * timeCoefficient;
            const layRangeOffsets = (1 - layProbability) / 2;
            const layRange = [layRangeOffsets, 1 - layRangeOffsets];
            const randomValue = getRandomValue(duck.owner + duck.assetId, blockchainEntropyHeader, 3);
            if (randomValue < layRange[0] || randomValue > layRange[1]) {
                return;
            }
            const randomCoefficient = randomFromSeed({
                seed: getRandomInteger(duck.owner + duck.assetId, blockchainEntropyHeader, 4),
                min: 0.5,
                max: 1,
            });
            const validityLengthMs = Math.round(25 * Math.pow(duck.huntPower, 0.75 * randomCoefficient) * 60 * 1000);

            if (!duck.nextLocation || !duck.currentLocation) {
                return;
            }

            const coordinates: [number, number] = [...duck.nextLocation.coordinates];
            const location = {
                type: LocationTypesEnum.Point,
                coordinates,
            };
            const virtualLocations = [location];
            await goldenEggRepository.create({
                eggId: `${duck.owner}-${duck.assetId}-${blockchainEntropyHeader.height}-${
                    blockchainEntropyHeader.VRF
                }${(+new Date()).toString(36)}`,
                createdByDuckId: duck.assetId,
                createdByUserAddress: duck.owner,
                createdAt: new Date(),
                validTill: new Date(Date.now() + validityLengthMs),
                opened: false,
                location,
                virtualLocations,
                virtualLocationsMultiPoint: {
                    type: LocationTypesEnum.MultiPoint,
                    coordinates: [coordinates],
                },
            });
        } catch (e) {
            sentryLoggerService.captureException(e, {
                extra: {
                    message: `Cannot generate GoldenEggs for duck ${duck.assetId}`,
                },
            });
        }
    }

    async generateEggsForDuckWithoutChecks(
        ducks: IDuck[],
        blockchainEntropyHeader: BlockHeader,
        generatingEggsAmount: number,
    ) {
        try {
            const allEggsToInsert = [];

            for (const duck of ducks) {
                const totalCapacity = await gameParamsServices.getDuckTotalCapacity(duck);
                const duckLaidEggs = await goldenEggRepository.getDuckLaidEggsCount(duck);
                const duckCapacityLeft = totalCapacity - duckLaidEggs;

                if (duckCapacityLeft <= 0) {
                    console.log('no capacity for duck', duck.assetId);
                    continue;
                }
                const eggsToGenerate = Math.min(duckCapacityLeft, generatingEggsAmount);
                for (let i = 0; i < eggsToGenerate; i++) {
                    const randomCoefficient = randomFromSeed({
                        seed: getRandomInteger(duck.owner + duck.assetId, blockchainEntropyHeader, 4),
                        min: 0.5,
                        max: 1,
                    });
                    const validityLengthMs = Math.round(
                        25 * Math.pow(duck.huntPower, 0.75 * randomCoefficient) * 60 * 1000,
                    );

                    if (!duck.nextLocation || !duck.currentLocation) {
                        continue;
                    }

                    const coordinates: [number, number] = [...duck.nextLocation.coordinates];
                    const location = {
                        type: LocationTypesEnum.Point,
                        coordinates,
                    };
                    const virtualLocations = [location];
                    allEggsToInsert.push({
                        eggId: `${duck.owner}-${duck.assetId}-${blockchainEntropyHeader.height}-${blockchainEntropyHeader.VRF}${(+new Date()).toString(36)}-${i}`,
                        createdByDuckId: duck.assetId,
                        createdByUserAddress: duck.owner,
                        createdAt: new Date(),
                        validTill: new Date(Date.now() + validityLengthMs),
                        opened: false,
                        tinsel: true,
                        location,
                        virtualLocations,
                        virtualLocationsMultiPoint: {
                            type: LocationTypesEnum.MultiPoint,
                            coordinates: [coordinates],
                        },
                    });
                }
            }

            if (allEggsToInsert.length > 0) {
                await goldenEggRepository.bulkCreate(allEggsToInsert);
                console.log(`${allEggsToInsert.length} eggs created in bulk for all ducks`);
            }
        } catch (e) {
            sentryLoggerService.captureException(e, {
                extra: {
                    message: `Cannot generate GoldenEggs for ducks`,
                },
            });
        }
    }

    async generateEggs() {
        try {
            const blockchainEntropyHeader = await blockchainService.getEntropyBlockHeader();

            await ducksStorage.each(async (duck) => {
                await this.generateEggsForDuck(duck, blockchainEntropyHeader);
            });
        } catch (e) {
            log('[ERROR][GENERATE EGGS]', e);
            sentryLoggerService.captureException(e, {
                extra: {
                    message: `Cannot generate ducks`,
                },
            });
        }
    }

    async generateEggForUserDucks(userAddress: string, generatingEggsAmount: number) {
        try {
            const blockchainEntropyHeader = await blockchainService.getEntropyBlockHeader();

            const ducks = await ducksStorage.getOwnedByUser(userAddress);
            console.log('generating eggs for user', userAddress, 'ducks count:', ducks.length);

            await this.generateEggsForDuckWithoutChecks(ducks, blockchainEntropyHeader, generatingEggsAmount).catch(
                (e) => console.error('error laying egg', e),
            );
        } catch (e) {
            log('[ERROR][GENERATE EGGS]', e);
        }
    }

    async activateBooster({ userAddress, boosterId, boosterType }) {
        const { location } = await userLocationsRepository.getUserLastLocation(userAddress);

        await boostersRepository.activateBooster({ boosterId, location });

        if (boosterType === BoosterTypeEnum.Snowball) {
            await goldenEggRepository.freezeEggsInLocation({ boosterId, location });
        }

        if (Object.keys(TINSEL_LAY_AMOUNT).includes(boosterType)) {
            await huntService.generateEggForUserDucks(userAddress, TINSEL_LAY_AMOUNT[boosterType]);
        }
    }

    async generateEggVirtualLocations() {
        const { start, logTime } = measureTimeSpent();
        start('[HUNT SERVICE] start generating eggs virtual locations...');
        const eggMinDistance = appConfigService.getEggMinDistance();
        const [eggsWithoutVirtualLocations, lastActiveUsers, entropyBlockHeader] = await Promise.all([
            goldenEggRepository.getEggsWithoutVirtualLocations(),
            userLocationsService.getLastActiveUsers(),
            blockchainService.getEntropyBlockHeader(),
        ]);
        logTime((spent) => [
            '[HUNT SERVICE] got',
            eggsWithoutVirtualLocations.length,
            'eggs without virtual locations in',
            spent.fromLast,
            'seconds',
        ]);

        if (lastActiveUsers.length === 0) {
            log('No last active users found, skipping virtual locations generation');
            return;
        }
        const bulkUpdates = [];

        for (const egg of eggsWithoutVirtualLocations) {
            const virtualLocationsCount = egg.virtualLocations.length;
            const knownUserLocations = [];
            for (let locationIndex = virtualLocationsCount; locationIndex < 6; locationIndex++) {
                let userLocationToAdd = lastActiveUsers.getNext({ avoidAddress: egg.createdByUserAddress });
                //TODO: WE CAN PROBABLY OFFLOAD THIS LOGIC TO THE AGGREGATE?
                let attempts = 0;
                while (knownUserLocations.includes(userLocationToAdd.address) && attempts <= 10) {
                    userLocationToAdd = lastActiveUsers.getNext({ avoidAddress: egg.createdByUserAddress });
                    attempts++;
                }
                console.log(
                    '[ADDING EGG] adding egg for ' + userLocationToAdd.address,
                    userLocationToAdd.location.coordinates,
                );
                knownUserLocations.push(userLocationToAdd.address);
                const seed = base58Encode(stringToBytes(locationIndex + egg.eggId + userLocationToAdd.deviceId));

                const duck = ducksStorage.get(egg.createdByDuckId);

                const radiusInMeters = duck ? getMaxRadius(duck.huntPower, duck.name) : 5000;

                const angle = randomFromSeed({
                    seed: getRandomInteger(seed, entropyBlockHeader, 0),
                    min: 0,
                    max: 360,
                });
                const distance = randomFromSeed({
                    seed: getRandomInteger(seed, entropyBlockHeader, 1),
                    min: eggMinDistance,
                    max: radiusInMeters,
                });

                egg.virtualLocations.push({
                    type: LocationTypesEnum.Point,
                    coordinates: move(userLocationToAdd.location.coordinates, distance, angle),
                });
            }
            bulkUpdates.push({
                eggId: egg.eggId,
                virtualLocations: egg.virtualLocations,
            });
        }

        if (bulkUpdates.length > 0) {
            await goldenEggRepository.bulkSetVirtualLocations(bulkUpdates);
        }
    }

    async isRopeEnabledForUser(userAddress: string | undefined, deviceId?: string | undefined): Promise<boolean> {
        if (!userAddress || userAddress === 'unknown') {
            return false;
        }

        return rewardsService.canUserOpenEgg(userAddress, deviceId);
    }

    async unlockRequest(duckId: string, address: string) {
        const duck = await apiService.getOneDuckDetailsV2(duckId);
        if (!duck || duck.owner !== address) {
            throw new AuthorizationException('Forbidden', 'You cannot request unlock');
        }
        await huntDucksRepository.setDuckUnlockRequest(duckId);
    }

    async isUnlockAllowed(duckId: string): Promise<boolean> {
        const huntDuck = await huntDucksRepository.getDuck(duckId);

        if (!huntDuck) {
            throw new RequestException('Bad Request', "Can't find a duck to unlock", {
                meta: { duckId: huntDuck.assetId },
            });
        }

        const unlockRequestDelay = appConfigService.getDuckUnlockRequestDelay();
        const isAccountCheater = await cheatsRepository.isAddressSubmittedCheater(huntDuck.owner);

        if (isAccountCheater) {
            throw new AuthorizationException('Unauthorized', 'Account suspended', {
                meta: { address: huntDuck.owner },
            });
        }

        return huntDuck?.unlockRequestAt && huntDuck.unlockRequestAt.getTime() + unlockRequestDelay < Date.now();
    }
}

const huntService = new HuntService();
export default huntService;
