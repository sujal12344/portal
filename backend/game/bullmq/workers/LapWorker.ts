/* eslint-disable no-underscore-dangle */
import { MAX_ROUND, ROUND_DURATION } from '$shared/constants';
import { getAddress, getAssetID } from '$shared/domain/constants';
import { basicLog } from '$shared/services/log/logging';
import { IDuckType } from '$shared/types';
import { verifyAddress } from '@waves/ts-lib-crypto';
import { InvokeScriptTransaction } from '@waves/ts-types';
import { WithId, WithProofs, broadcast, invokeScript, waitForTx } from '@waves/waves-transactions';
import axios from 'axios';
import { Job, QueueEvents, Worker, delay } from 'bullmq';
import { getCacheData, setCacheData } from '../../../cache';
import { NODE_URL } from '../../../constants';
import DuckModel from '../../../game/models/duck';
import GameModel, { IGameDocument } from '../../../game/models/game';
import PlayerModel from '../../../game/models/player';
import { IPlayerType } from '../../../game/models/player/IPlayerType';
import FarmsMigrationMap from '../../../models/mongo/farm/FarmsMap';
import pricesAndBalanceService from '../../../services/Prices&BalanceService';
import BullQueues from '../BullQueues';
import { LapAction } from '../QueueActions';
import { redisOptsFromUrl } from '../utils/redisOptions';
import { isDevEnv } from '$shared/utils';

interface Transfer {
    amount: number;
    recipient: string;
}

interface IReward {
    address: string;
    reward: number;
    farmContract: string;
    winsFactor: number;
    duckId?: string;
}

interface PlayerRewardsTable {
    [key: string]: {
        [key: string]: {
            legacyReward: number;
            winsFactor: number;
        };
    };
}

interface RewardResult {
    [key: string]: IReward[];
}

export default class LapWorker {
    private static instance: LapWorker;

    private LAP_MAX_GITTER = 3 * 60e3;

    private WAIT_FOR_GAMES_END = ROUND_DURATION * (MAX_ROUND + 1) + 10e3;

    private COUPONS_DAPP_ADDRESS = getAddress('COUPONS_DAPP');

    private ITEMS_DAPP_ADDRESS = getAddress('LOOT_BOXES_DAPP');

    private BURN_DAPP_ADDRESS = getAddress('BURN_DAPP');

    private EGG_ASSET_ID = getAssetID('EGG');

    private baseGame = {
        slug: 'clash_of_ducks',
        isActive: false,
        startDate: '',
        endDate: '',
        base: 0.999999,
        budget: 3,
        coefficient: 1.14,
        subSum: 174894,
        wins: 0,
        text: '<p>Welcome to Clash Of Farms!</p><p>You will receive collective farm Share Tokens as a reward for winning fights!</p><p>Join our Discord to report feedback: <a target="_blank"href="https://discord.gg/QuEkYhbWKx">discord.gg/QuEkYhbWKx</a></p>',
        caption: 'Tokens will be distributed automatically at the end of the lap.',
        winsFactors: {},
        farmsStats: {},
    };

    // eslint-disable-next-line no-useless-constructor
    private constructor() {}

    private async initLapWorker() {
        const worker = new Worker(
            BullQueues.LAPQUEUE_NAME,
            async (job: Job) => {
                await this.setUpLapWorker(job);
            },
            {
                connection: redisOptsFromUrl(process.env.REDIS_URL),
            },
        );
        const lapQueueEvents = new QueueEvents(BullQueues.LAPQUEUE_NAME, {
            connection: redisOptsFromUrl(process.env.REDIS_URL),
        });

        worker.on('error', async (error) => {
            console.error('LAPWORKER ERROR:', error);
            await this.sendToTelegram(`LAPWORKER ERROR:\n\n${error.toString()}`);
        });

        lapQueueEvents.on('failed', (args: { jobId: string; failedReason: string }) => {
            basicLog(`LAPWORKER: JOB ${args.jobId} FAILED IN LAPQUEUE WITH REASON: ${args.failedReason}`);
        });

        await BullQueues.lapQueue.add(LapAction.ACTIVATE_LAP, null, {
            removeOnComplete: 1000,
            removeOnFail: 5000,
        });
    }

    private async setUpLapWorker(job: Job): Promise<any> {
        if (job.name === LapAction.ACTIVATE_LAP) {
            await this.activateLap();
        } else if (job.name === LapAction.FINISH_LAP) {
            await this.finishLap(job);
        } else if (job.name === LapAction.CALCULATE_POOL_REWARDS) {
            await this.calculatePoolRewards(job);
        } else {
            basicLog('LAPWORKER JOB NOT FOUND:', job.name);
        }
    }

    private async activateLap(): Promise<void> {
        basicLog(`LAPWORKER: START ACTIVATE_LAP ${Date.now()}`);
        const todayStartDate = new Date();
        todayStartDate.setUTCHours(10, 0, 0, 0);

        let nextLap = await GameModel.findOne({ startDate: todayStartDate }, {}, { sort: { startDate: 1 } }).exec();

        if (!nextLap) {
            basicLog('LAPWORKER: CREATE LAP');
            const newLap = await this.createNewGame();
            basicLog('LAPWORKER: CREATE GAMEMODEL');
            await GameModel.create(newLap);
            basicLog('LAPWORKER: CREATE FIND ONE');
            nextLap = await GameModel.findOne(
                { isActive: false, startDate: todayStartDate },
                {},
                { sort: { startDate: 1 } },
            ).exec();
            basicLog('LAPWORKER: CREATE FIND ONE DONE');
            if (!nextLap) {
                throw new Error(`\x1b[31m$${'No next lap found'}\x1b[0m`);
            }
        }
        basicLog('LAPWORKER: FARM PLAYERS SELECT');
        const autoSelectFarmPlayers = await PlayerModel.find(
            { autoSelectFarm: { $exists: true, $ne: null } },
            { _id: true, autoSelectFarm: true },
        )
            .lean()
            .exec();
        basicLog('LAPWORKER: FARM PLAYERS UPDATE');
        await Promise.all(
            autoSelectFarmPlayers.map(({ _id, autoSelectFarm }) =>
                PlayerModel.updateOne({ _id }, { [`state.${nextLap._id}.selectedFarm`]: autoSelectFarm }),
            ),
        );
        basicLog('LAPWORKER: DUCKS FIND');
        const updDucks = await DuckModel.find(
            { selectFarmContract: { $ne: null } },
            { _id: true, selectFarmContract: true },
        )
            .lean()
            .exec();

        basicLog('LAPWORKER: DUCKS UPDATE');
        await Promise.all(
            updDucks.map((duck) =>
                DuckModel.updateOne(
                    { _id: duck._id },
                    { farmContract: duck.selectFarmContract, selectFarmContract: null },
                ),
            ),
        );
        basicLog(`LAPWORKER: UPDATE LAP; ${nextLap._id}`);
        await nextLap
            .updateOne({
                isActive: true,
            })
            .exec();

        const delay = new Date(nextLap.endDate).getTime() - Date.now();
        basicLog(`LAPWORKER: ADD EXTRA LAP`);
        await BullQueues.lapQueue.add(
            LapAction.FINISH_LAP,
            { gameId: nextLap._id },
            { delay, removeOnComplete: 1000, removeOnFail: 5000 },
        );
        basicLog('LAPWORKER: FINISH ACTIVATE_LAP');
        basicLog(
            `LAPWORKER: ${LapAction.FINISH_LAP} WILL START ON ${new Date(Date.now() + new Date(delay).getTime())}`,
        );
    }

    private async finishLap(job: Job): Promise<void> {
        basicLog('LAPWORKER: START FINISH_LAP');
        const game = await GameModel.findOne({ _id: job.data.gameId, isActive: true }).exec();
        await game.updateOne({ isActive: false }).exec();
        await BullQueues.lapQueue.add(LapAction.ACTIVATE_LAP, null, {
            delay: this.WAIT_FOR_GAMES_END,
            removeOnComplete: 1000,
            removeOnFail: 5000,
        });
        basicLog('LAPWORKER: FINISH FINISH_LAP');
        basicLog(
            `LAPWORKER: GAME ${game._id} IS STOPPED, CALCULATION STARTS ON ${new Date(
                Date.now() + this.WAIT_FOR_GAMES_END,
            )}}`,
        );
    }

    private async calculatePoolRewards(job: Job): Promise<void> {
        basicLog('calculatePoolRewards old job');
    }

    private async createNewGame(): Promise<IGameDocument> {
        // a new game starts every day at 10:00:00, ends next day at 2:00:00 in production mode or 09:40:00 in dev mode
        const startDate = new Date();
        startDate.setUTCHours(10, 0, 0, 0);
        const ttfth = 23 * 60 * 60 * 1000 + 40 * 60 * 1000; // 23:40h
        const sth = 16 * 60 * 60 * 1000; // 16h
        const endDate = new Date(startDate.getTime() + (isDevEnv() ? ttfth : sth));

        const game = this.baseGame;
        game.startDate = startDate.toISOString();
        game.endDate = endDate.toISOString();

        basicLog('LAPWORKER: CREATE GAMEMODEL INSIDE FUNCTION');
        const gameModel = await GameModel.create(game);
        return gameModel;
    }

    private async sendToTelegram(message: string): Promise<void> {
        const botUrl =
            'https://api.telegram.org/bot395566512:AAHoa3IsH_U1QpnFP5LO-spcB70tcWGxi1g/sendMessage?chat_id=-1001518474067&text=';

        if (process.env.NODE_ENV === 'production') {
            await axios.get(`${botUrl}${message}`);
        } else {
            basicLog(`SEND MESSAGE:\n${message}`);
        }
    }

    public static async getInstance(): Promise<LapWorker> {
        if (!LapWorker.instance) {
            LapWorker.instance = new LapWorker();
            await LapWorker.instance.initLapWorker();
        }

        return LapWorker.instance;
    }
}
