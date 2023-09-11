import { MAX_ROUND, ROUND_DURATION } from '$shared/constants';
import { getAddress } from '$shared/domain/constants';
import { basicLog } from '$shared/services/log/logging';
import { IDuckType } from '$shared/types';
import { urlString } from '$shared/utils';
import DuckModel from '../../models/duck';
import GameModel from '../../models/game';
import PlayerModel from '../../models/player';
import { IPlayerType } from '../../models/player/IPlayerType';
import FarmModel from '../../../models/mongo/farm';
import assetsService from '../../../services/AssetsService';
import ducksService from '../../../services/DucksService';
import helperService from '../../../services/HelperService';
import mantleService from '../../../services/MantleService';
import productionService from '../../../services/ProductionService';
import warsService from '../../../services/WarsService';
import { Job, QueueEvents, Worker } from 'bullmq';
import BullQueues from '../BullQueues';
import { DuckAction } from '../QueueActions';
import { redisOptsFromUrl } from '../utils/redisOptions';

interface IDAppResponseItem {
    key: string;
    type: 'boolean';
    value: boolean;
}

interface IDAppParsedItem {
    status: boolean;
    duckId: string;
    ownerAddress: string;
    mantleArtefactId: string;
}

export default class DuckWorker {
    private static instance: DuckWorker;

    private WAIT_FOR_GAMES_END = ROUND_DURATION * (MAX_ROUND + 1) + 10e3;

    private GAME_DAPP_ADDRESS = getAddress('GAME_DAPP');

    // eslint-disable-next-line no-useless-constructor
    private constructor() {}

    private async initDuckWorker() {
        const worker = new Worker(
            BullQueues.DUCKQUEUE_NAME,
            async (job: Job) => {
                await this.setUpDuckWorker(job);
            },
            {
                connection: redisOptsFromUrl(process.env.REDIS_URL),
            },
        );

        const duckQueueEvents = new QueueEvents(BullQueues.DUCKQUEUE_NAME, {
            connection: redisOptsFromUrl(process.env.REDIS_URL),
        });

        worker.on('error', (error) => {
            console.error('DUCKWORKER ERROR:', error);
        });

        duckQueueEvents.on('failed', (args: { jobId: string; failedReason: string }) => {
            basicLog(`DUCKWORKER: JOB ${args.jobId} FAILED IN DUCKQUEUE WITH REASON: ${args.failedReason}`);
        });

        BullQueues.duckQueue.getDelayed().then((jobs) => jobs.map((job) => job.remove()));

        BullQueues.duckQueue
            .getRepeatableJobs()
            .then((jobInfo) => Promise.all(jobInfo.map(({ key }) => BullQueues.duckQueue.removeRepeatableByKey(key))))
            .then(() =>
                BullQueues.duckQueue.add(DuckAction.CLEAN_STUCK_DUCKS, null, {
                    repeat: { every: 60e3 },
                    removeOnComplete: 1000,
                    removeOnFail: 5000,
                }),
            )
            .then(() =>
                BullQueues.duckQueue.add(DuckAction.SYNC_GAME_DUCKS, null, {
                    repeat: { every: 60e3 },
                    removeOnComplete: 1000,
                    removeOnFail: 5000,
                }),
            );
    }

    private async setUpDuckWorker(job: Job): Promise<any> {
        if (job.name === DuckAction.SYNC_GAME_DUCKS) {
            await this.syncGameDucks();
        } else if (job.name === DuckAction.CLEAN_STUCK_DUCKS) {
            await this.cleanStuckDucks();
        } else {
            basicLog('DUCKWORKER JOB NOT FOUND:', job.name);
        }
    }

    private async syncGameDucks() {
        basicLog('DUCKWORKER: START SYNC_GAME_DUCKS');
        try {
            const activeGameId: string | null = await GameModel.findOne({ isActive: true }, { _id: true }).then(
                // eslint-disable-next-line no-underscore-dangle
                (game) => (game ? game._id : null),
            );
            if (!activeGameId) {
                basicLog('DUCKWORKER: NO ACTIVE GAME, SKIP SYNC_GAME_DUCKS');
                return;
            }
            const farms = await FarmModel.find({}, { contract: true }).lean().exec();
            const farmsMap = farms.reduce((acc, farm) => {
                const account = acc;
                account[farm.contract] = undefined;
                return account;
            }, {} as { [key: string]: undefined });
            const dAppResponse = await helperService
                .fetchData(
                    urlString(`addresses/data/${this.GAME_DAPP_ADDRESS}`, {
                        matches: 'address_.*?_duck_.*?_artefact_mantle_artefactId_.*?_status',
                    }),
                )
                .then(({ data }) => data as IDAppResponseItem[]);
            basicLog(`DUCKWORKER: AMOUNT OF DUCKS TO SYNC: ${dAppResponse.length}`);
            const contractItems: IDAppParsedItem[] = dAppResponse
                .map((item) => {
                    try {
                        const [, ownerAddress, , duckId, , , , mantleArtefactId] = item.key.split('_');
                        return {
                            duckId,
                            mantleArtefactId,
                            ownerAddress,
                            status: item.value,
                        };
                    } catch (e) {
                        return null;
                    }
                })
                .filter((item) => !!item);
            const duckIdMantleIdMap = contractItems.reduce((acc, item) => {
                const account = acc;
                account[item.duckId] = item.mantleArtefactId;
                return account;
            }, {} as { [key: string]: string });
            const mantleDetailsMap = await warsService.getArtefactLevels(
                contractItems.map(({ mantleArtefactId }) => mantleArtefactId),
            );

            const ducksOwnersIds = Array.from(new Set(contractItems.map(({ ownerAddress }) => ownerAddress)));
            const activeDuckOwners: IPlayerType[] = await PlayerModel.find(
                { address: { $in: ducksOwnersIds } },
                { address: true, [`state.${activeGameId}.selectedFarm`]: true },
            ).exec();
            const activeDuckOwnersMap = activeDuckOwners.reduce((acc, item) => {
                const state = item.state ? item.state[activeGameId] : null;
                const account = acc;

                if (state) {
                    account[item.address] = state.selectedFarm;
                }
                return account;
            }, {});
            const contractItemsDuckIds = contractItems.map(({ duckId }) => duckId);
            const ducksExists = await DuckModel.find(
                { assetId: { $in: contractItemsDuckIds } },
                { assetId: true, farmContract: true, selectFarmContract: true },
            )
                .lean()
                .exec();
            const duckDetailsMap = new Map<string, IDuckType>(ducksExists.map((duck) => [duck.assetId, duck]));
            const ducksExistsMap = ducksExists.reduce((acc, { assetId }) => {
                const account = acc;
                account[assetId] = void 0;
                return account;
            }, {});
            const ducksOwnersMap: { [key: string]: string } = contractItems.reduce((acc, duck) => {
                const account = acc;
                account[duck.duckId] = duck.ownerAddress;
                return account;
            }, {});
            const ducks = await assetsService.fetchAssetsDetails(contractItems.map(({ duckId }) => duckId));
            const batches = helperService.batchEntries(ducks, 100);
            const promises = batches.map(async (batch) => {
                let copyBatch = batch;
                copyBatch = await ducksService.addItems(copyBatch);
                copyBatch = await productionService.addRarity(copyBatch);
                copyBatch = await ducksService.addAchievements(copyBatch);
                copyBatch.map((nft) => {
                    const copyNft = nft;
                    if (nft.achievements?.a && nft.achievements?.a.includes('grownup')) {
                        copyNft.rarity += 25;
                    }
                    return copyNft;
                });
                return copyBatch;
            });
            const ducksBatches = await Promise.all(promises);
            const [createDucksParams, updateDucksParams, farmDucksCount] = await this.handleDataPerDuck(
                ducksBatches,
                farmsMap,
                ducksOwnersMap,
                activeDuckOwnersMap,
                duckDetailsMap,
                mantleDetailsMap,
                duckIdMantleIdMap,
                ducksExistsMap,
                activeGameId,
            );

            if (createDucksParams.length) {
                basicLog(`DUCKWORKER: CREATE ${createDucksParams.length} DUCKS`);
                await DuckModel.create(createDucksParams);
            }

            await this.updateDucks(updateDucksParams, activeGameId, contractItemsDuckIds, farmDucksCount);
            BullQueues.duckQueue.add(DuckAction.SYNC_GAME_DUCKS, null, {
                delay: 30e3,
                removeOnComplete: 1000,
                removeOnFail: 5000,
            });
        } catch (e) {
            BullQueues.duckQueue.add(DuckAction.SYNC_GAME_DUCKS, null, {
                delay: 60e3,
                removeOnComplete: 1000,
                removeOnFail: 5000,
            });
            throw e;
        }
        basicLog('DUCKWORKER: FINISH SYNC_GAME_DUCKS');
    }

    private async cleanStuckDucks() {
        basicLog('DUCKWORKER: START CLEAN_STUCK_DUCKS');
        const stuckDucks = await DuckModel.find(
            { 'rentedBy.at': { $lte: Date.now() - this.WAIT_FOR_GAMES_END } },
            { assetId: true, rentedBy: true },
        ).exec();
        const promises = stuckDucks.map((duck) => DuckModel.UnlockDuck(duck.assetId, duck.rentedBy[0].address));

        await Promise.all(promises);

        if (stuckDucks.length) {
            basicLog(`DUCKWORKER: FINISH CLEAN_STUCK_DUCKS - AMOUNT OF DUCKS UNSTUCK: ${stuckDucks.length}`);
        } else {
            basicLog(`DUCKWORKER: FINISH CLEAN_STUCK_DUCKS - NO DUCKS TO UNSTUCK`);
        }
    }

    private async decideCreateOrUpdateDuck(
        ducksExistsMap,
        duck,
        duckParams,
        activeGameId,
        createDucksParams,
        updateDucksParams,
    ) {
        const copyDuckParams = duckParams;
        if (ducksExistsMap.hasOwnProperty(duck.assetId)) {
            const duckOldState = await DuckModel.findOne(
                { assetId: copyDuckParams.assetId },
                { owner: true, stats: true },
            ).exec();
            if (duckOldState.owner !== copyDuckParams.owner && duckOldState.stats) {
                const stats = { ...duckOldState.stats };
                if (stats[activeGameId] && stats[activeGameId].earned) {
                    stats[activeGameId].earned = 0;
                }
                copyDuckParams['stats'] = stats;
            } else {
                copyDuckParams['stats'] = duckOldState.stats;
            }
            if (!copyDuckParams['stats']) copyDuckParams['stats'] = {};
            if (!copyDuckParams['stats'][activeGameId]) copyDuckParams['stats'][activeGameId] = {};
            copyDuckParams['stats'][activeGameId].selectedFarm = copyDuckParams.farmContract;
            updateDucksParams.push(copyDuckParams);
        } else {
            copyDuckParams['stats'] = {
                [activeGameId]: { selectedFarm: copyDuckParams.farmContract },
            };
            createDucksParams.push(copyDuckParams);
        }

        return [createDucksParams, updateDucksParams];
    }

    private async handleDataPerDuck(
        ducksBatches,
        farmsMap,
        ducksOwnersMap,
        activeDuckOwnersMap,
        duckDetailsMap,
        mantleDetailsMap,
        duckIdMantleIdMap,
        ducksExistsMap,
        activeGameId,
    ) {
        let createDucksParams = [];
        let updateDucksParams = [];
        const farmDucksCount: { [key: string]: number } = {};

        for await (const duck of ducksBatches.flat(1)) {
            const farmContract = farmsMap.hasOwnProperty(ducksOwnersMap[duck.assetId])
                ? ducksOwnersMap[duck.assetId]
                : activeDuckOwnersMap[ducksOwnersMap[duck.assetId]] || null;
            if (!farmDucksCount[farmContract]) {
                farmDucksCount[farmContract] = 0;
            }
            farmDucksCount[farmContract] += 1;
            const duckDetails = duckDetailsMap.get(duck.assetId);
            const duckParams = {
                farmContract: farmContract ?? duckDetails?.farmContract ?? duckDetails?.selectFarmContract,
                isActive: true,
                name: duck.name,
                rarity: duck.rarity,
                assetId: duck.assetId,
                issueHeight: duck.issueHeight,
                lvl: mantleService.calculateLevelForInvestment(
                    mantleDetailsMap[duckIdMantleIdMap[duck.assetId]].invested / 1e8,
                ),
                achievements: duck.achievements || { a: [], n: null },
                items: duck.items || [],
                owner: ducksOwnersMap[duck.assetId],
            };

            [createDucksParams, updateDucksParams] = await this.decideCreateOrUpdateDuck(
                ducksExistsMap,
                duck,
                duckParams,
                activeGameId,
                createDucksParams,
                updateDucksParams,
            );
        }

        return [createDucksParams, updateDucksParams, farmDucksCount];
    }

    private async updateDucks(updateDucksParams, activeGameId, contractItemsDuckIds, farmDucksCount) {
        basicLog(`DUCKWORKER: UPDATE ${updateDucksParams.length} DUCKS`);
        await Promise.all(
            updateDucksParams.map((duckParams) =>
                DuckModel.updateOne(
                    { assetId: duckParams.assetId },
                    {
                        $set: {
                            isActive: duckParams.isActive,
                            farmContract: duckParams.farmContract,
                            name: duckParams.name,
                            rarity: duckParams.rarity,
                            lvl: duckParams.lvl,
                            achievements: duckParams.achievements,
                            items: duckParams.items,
                            owner: duckParams.owner,
                            [`stats.${activeGameId}.selectedFarm`]: duckParams.farmContract,
                        },
                    },
                ),
            ),
        );
        await DuckModel.updateMany({ assetId: { $nin: contractItemsDuckIds } }, { isActive: false }).exec();
        await DuckModel.updateMany({ assetId: { $in: contractItemsDuckIds } }, { isActive: true }).exec();
        await Promise.all(
            Object.keys(farmDucksCount).map((farmContract) =>
                GameModel.updateOne(
                    { _id: activeGameId },
                    { [`farmsStats.${farmContract}.ducksCount`]: farmDucksCount[farmContract] },
                ),
            ),
        );
        basicLog('DUCKWORKER: DUCKS PER FARM', JSON.stringify(farmDucksCount, null, 2));
    }

    public static async getInstance(): Promise<DuckWorker> {
        if (!DuckWorker.instance) {
            DuckWorker.instance = new DuckWorker();
            await DuckWorker.instance.initDuckWorker();
        }

        return DuckWorker.instance;
    }
}
