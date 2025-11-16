import * as geolib from 'geolib';

import * as wt from '@waves/waves-transactions';
import dayjs from 'dayjs';
import apiService from './ApiService';
import appConfigService from './AppConfigService';
import cheatsDetectionService from './CheatsDetectionService';
import sentryLoggerService from './LoggerService';
import statsService from './StatsService';
import userService from './UserService';
import { configService } from './config/ConfigService';
import { CheatReasonsEnum, IAppInfo, IGoldenEgg, RewardTypesEnum, TOpenEggRequest, TReward } from './config/types';
import multipliersContractDataStorage from './contracts-storages/multipliers';
import ropeCacheService from './services/rope-cache';
import wearableContractDataStorage from './contracts-storages/wearable';
import ducksStorage from './local-storages/ducks';
import cheatsRepository from './repository/cheats';
import ducksRepository from './repository/ducks';
import goldenEggRepository from './repository/golden-eggs';
import huntEggRewardItemsRepository from './repository/hunt-egg-reward-item';
import referralRepository from './repository/referral';
import specialEventsRepository from './repository/special-events';
import userLocationsRepository from './repository/user-locations';
import blockchainService from './services/blockchain';
import featuresService from './services/features';
import gameParamsServices from './services/game-params';
import goldenEggsServices from './services/golden-eggs';
import rentalDucksService from './services/rental-ducks';
import { AuthorizationException, RequestException } from './structures/exceptions';
import { getRandomInteger, getRandomItemFromArray, log, randomFromSeed, spread } from './utils';

const LOOT_BOXES_DAPP_ADDRESS = configService.getValue('LOOT_BOXES_DAPP_ADDRESS');
const HUNT_TRANSFER_SEED = configService.getValue('HUNT_TRANSFER_SEED');
const NODE_URL = configService.getValue('NODE_URL');

const MARKETING_EGG_ID_PREFIX =
    '3P4zJsq1XwHkRFjxH5QRVpc3AW8zGHJcNYY-X42gRyLVfACC5ZsKASHPGkKg8s5qfV5htFvejkAsz9W-3170635-E8R2gjv78MvVM8bUTJgQ2mmmZrm23LhuLkSSbH97XEjw';

const PERCENTAGE_VALUE = 0.05;

export class RewardsService {
    protected async validateEggOpening(openEggRequest: TOpenEggRequest, goldenEggDetails: IGoldenEgg) {
        const eggOpeningDistance = await appConfigService.getEggOpeningDistanceWithBoosts(openEggRequest.address);
        const lastUserLocation = await userLocationsRepository.getUserLastLocation(
            openEggRequest.address,
            openEggRequest.deviceId,
        );

        if (
            !lastUserLocation ||
            (lastUserLocation.location.coordinates[0] === 0 && lastUserLocation.location.coordinates[1] === 0)
        ) {
            throw new RequestException('Bad Request', 'Your device sends incorrect GPS coordinates', {
                meta: {
                    lastUserLocation,
                },
            });
        }
        if (goldenEggDetails.opened === true) {
            throw new RequestException('Bad Request', "You're trying to open already opened egg", {
                meta: {
                    eggId: goldenEggDetails.eggId,
                    opened: goldenEggDetails.opened,
                },
            });
        }
        if (new Date(goldenEggDetails.validTill).getTime() < Date.now()) {
            throw new RequestException('Bad Request', 'This EGG is not valid anymore', {
                meta: {
                    eggId: goldenEggDetails.eggId,
                    validTill: new Date(goldenEggDetails.validTill).getTime(),
                },
            });
        }
        let distanceFromUserInMeters = Number.MAX_VALUE;
        [goldenEggDetails.location, ...goldenEggDetails.virtualLocations].forEach((virtualLocation) => {
            const distance = geolib.getDistance(
                { latitude: virtualLocation.coordinates[1], longitude: virtualLocation.coordinates[0] },
                {
                    latitude: lastUserLocation.location.coordinates[1],
                    longitude: lastUserLocation.location.coordinates[0],
                },
            );
            if (distance < distanceFromUserInMeters) {
                distanceFromUserInMeters = distance;
            }
        });
        if (distanceFromUserInMeters > eggOpeningDistance) {
            throw new RequestException(
                'Bad Request',
                `You're too far from the egg, current distance is ${distanceFromUserInMeters} meters, max allowed is ${eggOpeningDistance} meters.`,
                {
                    meta: {
                        eggId: goldenEggDetails.eggId,
                        distanceFromUserInMeters,
                        eggOpeningDistance,
                        locations: [goldenEggDetails.location, ...goldenEggDetails.virtualLocations],
                    },
                },
            );
        }
    }

    protected async validateFreeEgg(openEggRequest: TOpenEggRequest) {
        const { lastDay: openedEggsLast24h, total: alreadyReceivedRewards } =
            await goldenEggsServices.getUserOpenedEggsCount(openEggRequest.address, openEggRequest.deviceId);
        const defaultMaxRewardsPerDevicePerDay = appConfigService.getDefaultMaxRewardsPerDevicePerDay();

        if (openedEggsLast24h >= defaultMaxRewardsPerDevicePerDay) {
            throw new RequestException(
                'Bad Request',
                `You reached your daily limit of Golden Eggs, please sign up and send at least one duck to the Ducks Hunt to increase the limit.`,
                {
                    meta: {
                        address: openEggRequest.address,
                        deviceId: openEggRequest.deviceId,
                        openedEggsLast24h,
                        defaultMaxRewardsPerDevicePerDay,
                    },
                },
            );
        }

        const defaultMaxCapacityPerDevice = appConfigService.getDefaultCapacityLimitPerDevice();
        if (alreadyReceivedRewards >= defaultMaxCapacityPerDevice) {
            throw new RequestException(
                'Bad Request',
                `You're not registered and don't have any ducks so you cannot open this Golden Egg, please sign up and send at least one duck to the Ducks Hunt.`,
                {
                    meta: {
                        address: openEggRequest.address,
                        deviceId: openEggRequest.deviceId,
                        alreadyReceivedRewards,
                        defaultMaxCapacityPerDevice,
                    },
                },
            );
        }
    }

    protected getTimeDependantChance(timeGap: { since?: number; until?: number }): number {
        const { since = Date.now(), until = Date.now() } = timeGap;
        const timeDiffInHours = (until - since) / 1000 / 60 / 60;
        const timeLeftInHours = (until - Date.now()) / 1000 / 60 / 60;

        return (
            140 *
            Math.pow(timeDiffInHours * timeLeftInHours, -(timeLeftInHours + timeDiffInHours) / (2 * timeDiffInHours))
        );
    }

    protected async getDailyItemReward(
        seed: string,
        address,
        ropeUsed: boolean,
    ): Promise<{ type: RewardTypesEnum; name: string } | null> {
        const [blockHeader, allRewards, limitPerDay, limitPerDayForNonRope] = await Promise.all([
            blockchainService.getEntropyBlockHeader(),
            huntEggRewardItemsRepository.getAllEnabled(),
            appConfigService.getEggDailyRewardLimit(),
            appConfigService.getRopedEggDailyRewardLimit(),
        ]);

        const random = randomFromSeed({
            seed: getRandomInteger(seed, blockHeader, 4),
            min: 0,
            max: 500,
        });

        log('[DAILY ITEM REWARD][RANDOM]', address, random);

        const promises = allRewards.map(async (reward) => {
            const egg = await goldenEggRepository.getOpenedTodayRewardByName(reward.name);

            return { ...reward, opened: !!egg, ropeUsed: egg?.ropeUsed || !!egg?.ropedByUserAddress };
        });

        const allRewardsWithStatus = await Promise.all(promises);

        const openedRewardWithoutRopeUse = allRewardsWithStatus.filter((reward) => reward.opened && !reward.ropeUsed);
        const openedRewardWithRopeUse = allRewardsWithStatus.filter((reward) => reward.opened && reward.ropeUsed);
        log('[DAILY REWARD][openedRewardWithoutRopeUse]', openedRewardWithoutRopeUse.length);
        log('[DAILY REWARD][openedRewardWithRopeUse]', openedRewardWithRopeUse.length);

        if (openedRewardWithRopeUse.length >= limitPerDay && ropeUsed) {
            log('[DAILY REWARD][LIMIT PER DAY EXCEEDED FOR ROPED USERS]', address);
            return null;
        }

        if (openedRewardWithoutRopeUse.length >= limitPerDayForNonRope && !ropeUsed) {
            log('[DAILY REWARD][LIMIT PER DAY EXCEEDED FOR NOT ROPED USERS]', address);
            return null;
        }

        if (
            openedRewardWithoutRopeUse.length >= limitPerDayForNonRope &&
            openedRewardWithRopeUse.length >= limitPerDay
        ) {
            log(
                '[DAILY REWARD][LIMIT PER DAY EXCEEDED]',

                address,
            );
            return null;
        }

        const notOpenedRewards = allRewardsWithStatus.filter(({ opened, nonRope }) =>
            ropeUsed ? !opened && !nonRope : !opened,
        );

        if (!notOpenedRewards.length) {
            log('[DAILY REWARD][ALL WAS OPENED TODAY]', address);
            return null;
        }

        const reward = getRandomItemFromArray(notOpenedRewards);

        const chance = this.getTimeDependantChance({
            since: dayjs().startOf('day').valueOf(),
            until: dayjs().endOf('day').valueOf(),
        });

        log(`[${reward.name} REWARD][CHANCE]`, address, chance, random);

        if (random < chance) {
            try {
                await this.createDailyRewardNFT(reward.name, address);
            } catch (error) {
                log(`[ERROR][${reward.name} REWARD]`, address, error);

                sentryLoggerService.captureException(error, {
                    extra: {
                        message: `Cannot create ${reward.name}`,
                        address,
                    },
                });
                return null;
            }
            return { type: reward.type, name: reward.name };
        }

        return null;
    }

    protected async createDailyRewardNFT(type: string, receiver: string) {
        const invoke = wt.invokeScript(
            {
                dApp: LOOT_BOXES_DAPP_ADDRESS,
                call: {
                    function: 'issueArtefact',
                    args: [
                        { type: 'string', value: type },
                        { type: 'string', value: receiver },
                    ],
                },
            },
            HUNT_TRANSFER_SEED,
        );
        await wt.broadcast(invoke, NODE_URL);
        await wt.waitForTx(invoke.id, { apiBase: NODE_URL });
    }

    protected async getNftReward(seed: string): Promise<{ type: RewardTypesEnum; name: string } | null> {
        const blockHeader = await blockchainService.getEntropyBlockHeader();
        const random = randomFromSeed({
            seed: getRandomInteger(seed, blockHeader, 4),
            min: 0,
            max: 100,
        });
        const huntSpecialEvents = await specialEventsRepository.getAll();

        for (const event of huntSpecialEvents) {
            const feature = await featuresService.getActiveFeature(event.feature);

            if (!feature.enabled) {
                continue;
            }

            const uniqueRewards = event.rewards.filter((reward) => reward.kind === 'UNIQUE');

            for (const reward of uniqueRewards) {
                if (await goldenEggRepository.wasOpened(reward.name)) {
                    continue;
                }
                const chance =
                    reward.chance === 'TIME_DEPENDENT' ? this.getTimeDependantChance(feature) : reward.chance;

                if (random < chance) {
                    return { type: reward.type, name: reward.name };
                }
            }
            const commonRewards = event.rewards.filter((reward) => reward.kind === 'COMMON');

            if (commonRewards.length === 0) {
                continue;
            }

            const chancesSum = commonRewards.reduce(
                (sum, reward) =>
                    reward.chance === 'TIME_DEPENDENT' ? this.getTimeDependantChance(feature) : reward.chance,
                0,
            );
            const averageChance = chancesSum / commonRewards.length;

            if (random >= averageChance) {
                continue;
            }
            const itemIndex = Math.round(
                randomFromSeed({
                    seed: getRandomInteger(seed, blockHeader, 5),
                    min: 0,
                    max: commonRewards.length - 1,
                }),
            );
            const reward = commonRewards[itemIndex];

            return { type: reward.type, name: reward.name };
        }

        return null;
    }

    protected isMarketingEgg(openEggRequest: TOpenEggRequest): boolean {
        return openEggRequest.eggId.includes(MARKETING_EGG_ID_PREFIX);
    }

    protected userHaveDucks(address: string) {
        const ducksFromUser = ducksStorage.getOwnedByUser(address);

        return ducksFromUser.length !== 0;
    }

    protected async calculateReward(
        openEggRequest: TOpenEggRequest,
        goldenEggDetails: IGoldenEgg,
        //eslint-disable-next-line @typescript-eslint/no-explicit-any
        referrer: any,
        { minReward, maxReward }: { minReward: number; maxReward: number },
    ): Promise<{ amount: number; referrerPercentage: number }> {
        const [blockHeader, duck, easterEggChance, minRewardSpreadPercentage, maxRewardSpreadPercentage] =
            await Promise.all([
                blockchainService.getEntropyBlockHeader(),
                apiService.getOneDuckDetailsV2(goldenEggDetails.createdByDuckId),
                appConfigService.getEasterEggChance(),
                appConfigService.getEggMinRewardSpreadPercent(),
                appConfigService.getEggMaxRewardSpreadPercent(),
            ]);
        const desiredFinalRewardsSum = await gameParamsServices.getDuckFinalDesiredSpice(duck);
        const totalCapacity = await gameParamsServices.getDuckTotalCapacity(duck);
        const duckLaidEggs = await goldenEggRepository.getDuckLaidEggs(duck);
        const totalPaidRewards = duckLaidEggs.reduce((accumulator, goldenEgg) => {
            return accumulator + (goldenEgg.reward?.type === RewardTypesEnum.SPICE ? goldenEgg.reward.amount : 0);
        }, 0);

        log('[CALCULATE_REWARD][desiredFinalRewardsSum]', duck.assetId, desiredFinalRewardsSum);
        log('[CALCULATE_REWARD][Total Capacity]', duck.assetId, totalCapacity);
        log('[CALCULATE_REWARD][Total Paid Rewards]', duck.assetId, totalPaidRewards);

        const seed = duck.owner + duck.assetId;
        const rewardsLeft = desiredFinalRewardsSum - totalPaidRewards / 1e8;
        const openedEggsCount = duckLaidEggs.filter((goldenEggDetails) => goldenEggDetails.opened === true).length;
        const averageRewardPerEggLeft = rewardsLeft / (totalCapacity - openedEggsCount);

        const rewardSpreadThresholdPercentage = randomFromSeed({
            seed: getRandomInteger(seed, blockHeader, 1),
            min: minRewardSpreadPercentage,
            max: maxRewardSpreadPercentage,
        });

        log('[CALCULATE_REWARD][rewardSpreadThresholdPercentage]', duck.assetId, rewardSpreadThresholdPercentage);

        const easterEggGettingRandom = randomFromSeed({
            seed: getRandomInteger(seed, blockHeader, 3),
            min: 0,
            max: 100,
        });
        const userDucks = ducksStorage.getOwnedByUser(openEggRequest.address);
        const bonusses = await wearableContractDataStorage.getTotalBonusFromPets(userDucks);
        const multiplier = Math.max(bonusses.easterEggCatchBonus, 1);

        log('[CALCULATE_REWARD][EASTER MULTIPLIER]', bonusses.easterEggCatchBonus, multiplier);

        const isEasterEgg = easterEggGettingRandom <= easterEggChance;

        if (isEasterEgg) {
            const easterEggReward = Math.min(rewardsLeft * 0.2 * multiplier, 10 * multiplier);

            const calculateAmount = Math.round(easterEggReward * 1e8);
            const referrerPercentage = !referrer ? 0 : calculateAmount * PERCENTAGE_VALUE;

            return { amount: calculateAmount - referrerPercentage, referrerPercentage };
        }

        const [minSpreadThreshold, maxSpreadThreshold] = spread(
            averageRewardPerEggLeft,
            rewardSpreadThresholdPercentage,
        );

        const reward = randomFromSeed({
            seed: getRandomInteger(seed, blockHeader, 2),
            min: Math.min(averageRewardPerEggLeft, Math.max(minReward, minSpreadThreshold)),
            max: Math.min(maxReward, rewardsLeft, maxSpreadThreshold),
        });

        const referrerPercentage = !referrer ? 0 : Math.floor(reward * PERCENTAGE_VALUE * 1e8);
        const amount = !referrer ? Math.round(reward * 1e8) : Math.round(reward * 1e8) - referrerPercentage;

        if (amount < 0) {
            return { amount: 100000, referrerPercentage: 0 };
        }
        return { amount: amount, referrerPercentage };
    }

    protected async openMarketingEgg(
        openEggRequest: TOpenEggRequest,
        goldenEggDetails: IGoldenEgg,
        //eslint-disable-next-line @typescript-eslint/no-explicit-any
        referrer: any,
    ): Promise<TReward> {
        const blockchainEntropyHeader = await blockchainService.getEntropyBlockHeader();
        const duckId = openEggRequest.eggId.split('-')[1];
        const marketingEggIndex = parseInt(openEggRequest.eggId.replace(MARKETING_EGG_ID_PREFIX, ''));

        if (isNaN(marketingEggIndex)) {
            return this.openFreeEgg(openEggRequest, goldenEggDetails, referrer);
        }
        const unopenedMarketingEggs = await goldenEggRepository.getUnopenedMarketingEggs();

        const reward = await appConfigService.getMarketingDucksPoolSizeConcurrently(
            async (marketingDucksPool): Promise<TReward | undefined> => {
                const unusedDucks = await ducksRepository.getUnusedMarketingDucks();

                const randomDuckIndex = randomFromSeed({
                    seed: getRandomInteger(duckId, blockchainEntropyHeader, 2),
                    min: 0,
                    max: Math.min(unusedDucks.length, marketingDucksPool),
                });

                const poolPosition = randomFromSeed({
                    seed: getRandomInteger(duckId, blockchainEntropyHeader, 1),
                    min: 0,
                    max: unopenedMarketingEggs.length,
                });

                if (unusedDucks.length === 0 || marketingDucksPool === 0 || poolPosition > marketingDucksPool) {
                    return;
                }

                const { assetId, name } = unusedDucks[randomDuckIndex];
                await ducksRepository.setMarketingDuckUsed(assetId);

                return {
                    type: RewardTypesEnum.DUCK,
                    amount: 1,
                    multiplier: 1,
                    referrerRewardAmount: 0,
                    receiverAddress: openEggRequest.address,
                    receiverDeviceId: openEggRequest.deviceId,
                    meta: {
                        name,
                        duckId: assetId,
                        marketPrice: 0,
                    },
                    paid: false,
                };
            },
        );

        if (!reward) {
            return this.openFreeEgg(openEggRequest, goldenEggDetails, referrer);
        }

        await appConfigService.decrementMarketingDucksPoolSize();

        return reward;
    }

    protected async openFreeEgg(
        openEggRequest: TOpenEggRequest,
        goldenEggDetails: IGoldenEgg,
        //eslint-disable-next-line @typescript-eslint/no-explicit-any
        referrer: any,
    ): Promise<TReward> {
        if (!this.isMarketingEgg(openEggRequest)) {
            await this.validateFreeEgg(openEggRequest);
        }

        const calculateAmount = await this.calculateReward(openEggRequest, goldenEggDetails, referrer, {
            minReward: appConfigService.getFreeEggMinReward(),
            maxReward: appConfigService.getFreeEggMaxReward(),
        });

        return {
            type: RewardTypesEnum.SPICE,
            amount: calculateAmount.amount,
            multiplier: multipliersContractDataStorage.getActiveMultiplier(openEggRequest.address),
            referrerRewardAmount: calculateAmount.referrerPercentage,
            receiverAddress: openEggRequest.address,
            receiverDeviceId: openEggRequest.deviceId,
            paid: false,
            meta: {},
        };
    }

    protected async openPaidEgg(
        openEggRequest: TOpenEggRequest,
        goldenEggDetails: IGoldenEgg,
        //eslint-disable-next-line @typescript-eslint/no-explicit-any
        referrer: any,
    ): Promise<TReward> {
        const receiverAddress = openEggRequest.address;

        const [blockHeader, totalCapacity, { total: totalOpened, lastDay: openedLastDay }, maxEggsPerDay] =
            await Promise.all([
                blockchainService.getEntropyBlockHeader(),
                statsService.getUserTotalCapacity(openEggRequest.address, openEggRequest.deviceId),
                goldenEggsServices.getUserOpenedEggsCount(openEggRequest.address, openEggRequest.deviceId),
                statsService.getUsersMaxEggsPerDay(openEggRequest.address),
            ]);
        const duck = ducksStorage.get(goldenEggDetails.createdByDuckId);
        const seed = duck.owner + duck.assetId;

        if (openedLastDay >= maxEggsPerDay) {
            throw new RequestException(
                'Bad Request',
                'You cannot open the egg, you have already reached your daily maximum',
                {
                    meta: {
                        address: openEggRequest.address,
                        deviceId: openEggRequest.deviceId,
                        openedLastDay,
                        maxEggsPerDay,
                    },
                },
            );
        }

        if (totalOpened >= totalCapacity) {
            throw new RequestException(
                'Bad Request',
                'You cannot open the egg, you have already reached your capacity limit',
                {
                    meta: {
                        address: openEggRequest.address,
                        deviceId: openEggRequest.deviceId,
                        totalOpened,
                        totalCapacity,
                    },
                },
            );
        }

        const dailyItemReward = await this.getDailyItemReward(seed, openEggRequest.address, goldenEggDetails.ropeUsed);

        if (dailyItemReward != null) {
            const { type, name } = dailyItemReward;

            return {
                type,
                amount: 1,
                multiplier: 1,
                referrerRewardAmount: 0,
                receiverAddress,
                receiverDeviceId: openEggRequest.deviceId,
                paid: false,
                meta: { name },
            };
        }

        const nftReward = await this.getNftReward(seed);
        if (nftReward != null) {
            const { type, name } = nftReward;

            return {
                type,
                amount: 1,
                multiplier: 1,
                referrerRewardAmount: 0,
                receiverAddress,
                receiverDeviceId: openEggRequest.deviceId,
                paid: false,
                meta: { name },
            };
        }

        const canAddressPlay = await cheatsDetectionService.canAddressPlay(goldenEggDetails.createdByUserAddress);
        const stealChance = !canAddressPlay ? 1 : await userService.getStealChance(receiverAddress);
        const isStolen = randomFromSeed({ seed: getRandomInteger(seed, blockHeader, 3) }) <= stealChance;

        const referrerDuck = await referralRepository.getReffererByReferral(duck.owner);
        const isReferrer = isStolen ? referrer : referrerDuck?.referrer;

        const calculateAmount = await this.calculateReward(openEggRequest, goldenEggDetails, isReferrer, {
            maxReward: appConfigService.getEggMaxReward(),
            minReward: appConfigService.getEggMinReward(),
        });

        const result = {
            type: RewardTypesEnum.SPICE,
            amount: calculateAmount.amount,
            multiplier: isStolen ? multipliersContractDataStorage.getActiveMultiplier(receiverAddress) : 1,
            referrerRewardAmount: calculateAmount.referrerPercentage,
            receiverAddress: isStolen ? receiverAddress : duck.owner,
            receiverDeviceId: isStolen ? openEggRequest.deviceId : undefined,
            paid: false,
            meta: {},
            duckOwnerRewardAmount: 0,
            duckOwner: '',
        };

        if (duck.assetOwner) {
            const rentalDuck = await rentalDucksService.getRentalDuck(duck.assetId);
            const rewardRatio = rentalDuck.rewardRatio;

            const calculateReward = (result.amount * rewardRatio) / 100;

            result.duckOwnerRewardAmount = Math.round(calculateReward);
            result.amount = result.amount - result.duckOwnerRewardAmount;
            result.duckOwner = duck.assetOwner;
        }

        return result;
    }

    async openEgg(openEggRequest: TOpenEggRequest, version: IAppInfo): Promise<TReward> {
        await this.banUserIfLivenessDoesNotVerified(openEggRequest, version);
        const referrer = await referralRepository.getReffererByReferral(openEggRequest.address);

        const goldenEggDetails = await goldenEggRepository.get(openEggRequest.eggId);

        // Check if egg is roped
        // The rope cache service automatically falls back to blockchain if cache doesn't have the data
        // This handles both new rope transactions (cache lag) and historical ropes (before cache config)
        const ropeUsed = await ropeCacheService.isRoped(openEggRequest.eggId, openEggRequest.address);

        // Validate egg location if it wasn't roped
        if (!ropeUsed) {
            await this.validateEggOpening(openEggRequest, goldenEggDetails);
        }

        //TODO: Don't let open to too fast guys
        if (this.isMarketingEgg(openEggRequest)) {
            const rewardObject = await this.openMarketingEgg(openEggRequest, goldenEggDetails, referrer);

            return this.saveReward(openEggRequest, rewardObject, ropeUsed);
        }

        const userHaveDucks = this.userHaveDucks(openEggRequest.address);

        if (!userHaveDucks) {
            const rewardObject = await this.openFreeEgg(openEggRequest, goldenEggDetails, referrer);

            return this.saveReward(openEggRequest, rewardObject, ropeUsed);
        }

        const rewardObject = await this.openPaidEgg(openEggRequest, goldenEggDetails, referrer);
        const { id } = await this.saveReward(openEggRequest, rewardObject, ropeUsed);

        if (openEggRequest.address) {
            this.attachUserAddressToEggs(openEggRequest);
        }

        const spiceRewardMultiplier = appConfigService.getSpiceRewardMultiplier();

        return {
            id,
            ...rewardObject,
            amount:
                rewardObject.receiverAddress === openEggRequest.address
                    ? rewardObject.amount * spiceRewardMultiplier
                    : 0,
        };
    }

    async getReward(rewardId: string): Promise<Pick<TReward, 'id' | 'type' | 'amount' | 'multiplier' | 'meta'>> {
        const egg = await goldenEggRepository.getEggByRewardId(rewardId);
        if (!egg) {
            throw new RequestException('Not Found', 'Incorrect id');
        }

        const spiceRewardMultiplier = appConfigService.getSpiceRewardMultiplier();
        const { amount, type, multiplier, meta } = egg.reward;

        return {
            id: rewardId,
            amount: amount * spiceRewardMultiplier,
            type,
            multiplier,
            meta,
        };
    }

    async saveReward(openEggRequest: TOpenEggRequest, reward: TReward, ropeUsed: boolean): Promise<TReward> {
        const { eggId, location, address, deviceId } = openEggRequest;
        const userLocation = await userLocationsRepository.getUserLastLocation(address, deviceId);
        const responseReferrer = await referralRepository.getReffererByReferral(reward.receiverAddress);

        const referrer = responseReferrer?.referrer ?? null;

        const createdReward = await goldenEggRepository.openEgg({
            eggId,
            reward,
            address,
            deviceId,
            eggLocation: location,
            userLocation: userLocation?.location,
            ropeUsed,
            referrer,
        });
        reward.id = createdReward?._id;

        return reward;
    }

    async canUserOpenEgg(address: string, deviceId: string): Promise<boolean> {
        const userHaveDucks = this.userHaveDucks(address);

        const { lastDay: openedEggsLast24h, total: alreadyReceivedRewards } =
            await goldenEggsServices.getUserOpenedEggsCount(address, deviceId);

        if (!userHaveDucks) {
            const defaultMaxRewardsPerDevicePerDay = appConfigService.getDefaultMaxRewardsPerDevicePerDay();

            if (openedEggsLast24h >= defaultMaxRewardsPerDevicePerDay) {
                return false; // User reached daily limit of Golden Eggs
            }

            const defaultMaxCapacityPerDevice = appConfigService.getDefaultCapacityLimitPerDevice();
            if (alreadyReceivedRewards >= defaultMaxCapacityPerDevice) {
                return false; // User not registered and don't have any Ducks so you cannot open this Golden Egg
            }
            return true;
        }

        const [totalCapacity, maxEggsPerDay] = await Promise.all([
            statsService.getUserTotalCapacity(address, deviceId),
            statsService.getUsersMaxEggsPerDay(address),
        ]);

        if (openedEggsLast24h >= maxEggsPerDay) {
            return false; // User already reached daily maximum
        }

        if (alreadyReceivedRewards >= totalCapacity) {
            return false; // User already reached capacity limit
        }

        return true;
    }

    async attachUserAddressToEggs(openEggRequest: TOpenEggRequest) {
        try {
            await goldenEggRepository.attachUserAddressToEggs(openEggRequest.address, openEggRequest.deviceId);
        } catch (err) {
            sentryLoggerService.captureException(err, {
                extra: {
                    message: 'Cannot attach user address to EGGs',
                    openEggRequest,
                },
            });
        }
    }

    async banUserIfLivenessDoesNotVerified(openEggRequest: TOpenEggRequest, version: IAppInfo) {
        const { address, deviceId } = openEggRequest;
        const feature = await featuresService.getActiveFeature('LIVENESS_VERIFICATION_ENABLED');
        const isEnabled = featuresService.isFeatureActualForVersion(feature, version);

        if (!isEnabled || !address) {
            return;
        }

        const isVerified = userService.isAddressLivenessVerified(address);

        if (!isVerified) {
            const user = { address, deviceId };
            await cheatsRepository.banUser(user, CheatReasonsEnum.OpenedEggWithoutVerification);
            throw new AuthorizationException('Unauthorized', 'You cannot open the egg, you should pass verification', {
                meta: {
                    address,
                    deviceId,
                },
            });
        }
    }
}

const rewardsService = new RewardsService();
export default rewardsService;
