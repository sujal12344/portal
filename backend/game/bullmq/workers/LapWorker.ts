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

        await BullQueues.lapQueue.add(LapAction.CALCULATE_POOL_REWARDS, { autoRun: true } as any, {
            repeat: {
                pattern: '30 2 * * *',
            },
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
        basicLog('LAPWORKER: START CALCULATE_POOL_REWARDS');
        try {
            const tillLapDate = job.data.tillLapDate ? new Date(job.data.tillLapDate) : new Date();
            tillLapDate.setUTCHours(2, 30, 0, 0);

            const fromLapDate = new Date(tillLapDate);
            fromLapDate.setUTCDate(fromLapDate.getUTCDate() - 1);
            fromLapDate.setUTCHours(10, 0, 0, 0);

            const prevLap = await GameModel.findOne({ startDate: { $lt: tillLapDate, $gte: fromLapDate } }, undefined, {
                limit: 1,
                sort: { endDate: -1 },
            }).exec();

            if (!prevLap) {
                throw new Error(`No game has been found between ${fromLapDate} and ${tillLapDate}`);
            }

            if (job.data.autoRun && (await getCacheData(`LAP_PAID_${prevLap._id}`))) {
                throw new Error(`Lap ${prevLap._id} has been paid already`);
            }

            const duckWins = await this.getDucksRewardsByLaps([prevLap._id]);
            const temp = await this.getPlayersRewardsByLaps(prevLap._id);
            const playerWins = temp.rewards;
            const winnerAddress = temp.winnerAddress;
            const totalDuckWins = duckWins.reduce((acc, { winsFactor }) => acc + winsFactor, 0);
            const totalPlayerWins = playerWins.reduce((acc, { winsFactor }) => acc + winsFactor, 0);
            const totalWinsFactor = totalDuckWins + totalPlayerWins;
            this.mapWinsToReward(totalWinsFactor, prevLap.budget, [duckWins, playerWins]);

            const savePlayersPromise = playerWins.map((player) =>
                PlayerModel.updateOne(
                    { address: player.address },
                    { $set: { [`state.${prevLap._id}.calculatedReward`]: player.reward } },
                ),
            );
            const saveDucksPromise = duckWins.map((duck) =>
                DuckModel.updateOne(
                    { _id: duck.duckId },
                    { $set: { [`stats.${prevLap._id}.calculatedReward`]: duck.reward } },
                ),
            );

            await Promise.all([...saveDucksPromise, ...savePlayersPromise]);

            const farmsHasRewards = this.groupRewards(duckWins, playerWins);
            const duckRewardsAmount = duckWins.reduce((acc, { reward }) => acc + reward, 0);
            const playerRewardsAmount = playerWins.reduce((acc, { reward }) => acc + reward, 0);
            const message =
                `LAP CALCULATION:\n\n` +
                `Lap ID: ${prevLap._id}\n` +
                `Total wins factor | ducks: ${totalDuckWins}\n` +
                `Total wins factor | players: ${totalPlayerWins}\n` +
                `Total wins factor | overall: ${totalWinsFactor}\n` +
                `-------------------------------------------\n` +
                `Rewards | ducks: ${duckRewardsAmount}\n` +
                `Rewards | players: ${playerRewardsAmount}\n` +
                `Rewards | overall: ${duckRewardsAmount + playerRewardsAmount}\n`;

            await this.sendToTelegram(message);
            basicLog('LAPWORKER:', message);

            if (job.data.dryRun) {
                basicLog(`LAPWORKER: CALCULATE_POOL_REWARDS DRY RUN, EXIT WITHOUT EXECUTING PAYOUT`);
            } else {
                // Does not work for development because EGG_ASSET_ID is env dependent, but BURN_DAPP_ADDRESS is not.
                const balances = await pricesAndBalanceService.getAssetBalances(this.BURN_DAPP_ADDRESS);
                const balance = balances.find((balance) => balance.assetId === this.EGG_ASSET_ID);

                if (balance.balance / 1e8 < duckRewardsAmount + playerRewardsAmount + 1) {
                    throw new Error(`Lap ${prevLap._id} payout aborted, not enough funds available`);
                }
                await this.executePayout(prevLap._id, farmsHasRewards, winnerAddress);
            }
        } catch (e) {
            console.error(e);
            await this.sendToTelegram(`ERROR DURING PAYOUT:\n\n${e.toString()}`);
        }
        basicLog('LAPWORKER: FINISH CALCULATE_POOL_REWARDS');
    }

    private async executePayout(
        lapId: any,
        farmsHasRewards: { [key: string]: IReward[] },
        winnerAddress: string,
    ): Promise<void> {
        basicLog('LAPWORKER: EXECUTING PAYOUT');
        for await (const tmpFarmContract of Object.keys(farmsHasRewards)) {
            const farmContract = FarmsMigrationMap.get(tmpFarmContract) || tmpFarmContract;
            if (!verifyAddress(farmContract)) continue;
            let rewards = farmsHasRewards[farmContract] || [];
            if (farmContract !== tmpFarmContract) {
                rewards = rewards.concat(...(farmsHasRewards[tmpFarmContract] || []));
            }

            const transfers = this.mergeTransfers(this.mapRewardsToTransfers(rewards));
            const transfersAmount = this.getTransfersAmount(transfers);
            basicLog(
                `TRANSFER FOR ${farmContract}, AMOUNT TO TRANSFER: ${transfersAmount} (${
                    transfersAmount / 1e8
                }), RECIPIENTS COUNT: ${transfers.length}`,
            );

            const batchVeggTx = this.getVeggTransactions(transfers);
            for await (const veggTx of batchVeggTx) {
                basicLog(`LAPWORKER: BROADCASTING ${batchVeggTx.indexOf(veggTx) + 1} OF ${batchVeggTx.length} MASS TX`);
                basicLog(veggTx);
                await broadcast(veggTx, NODE_URL).catch(async (e) => {
                    console.error(e);
                    await this.sendToTelegram(`ERROR DURING BROADCAST:\n\n${e.toString()}`);
                    throw e;
                });
                await waitForTx(veggTx.id, { apiBase: NODE_URL });
                const paidAddresses = veggTx.call.args[0].value
                    .toString()
                    .split(';')
                    .map((recipient) => recipient.split(':')[0]);
                await PlayerModel.updateMany(
                    { address: { $in: paidAddresses } },
                    { [`state.${lapId}.paid`]: true },
                ).exec();
                await DuckModel.updateMany({ owner: { $in: paidAddresses } }, { [`stats.${lapId}.paid`]: true }).exec();
                await delay(10_000);
            }
        }

        basicLog(`Send ITEM-SWORD to : ${winnerAddress}`);
        await this.sendToTelegram(`Send ITEM-SWORD to : ${winnerAddress}`);
        const swordSend = invokeScript(
            {
                dApp: this.ITEMS_DAPP_ADDRESS,
                call: {
                    function: 'issueArtefact',
                    args: [
                        { type: 'string', value: 'ART-FIRE_SWORD' },
                        { type: 'string', value: winnerAddress },
                    ],
                },
                payment: [],
            },
            process.env.GAME_TRANSFER_SEED,
        );
        await broadcast(swordSend, NODE_URL).catch(async (e) => {
            console.error(e);
            await this.sendToTelegram(`ERROR DURING BROADCAST:\n\n${e.toString()}`);
            throw e;
        });
        await waitForTx(swordSend.id, { apiBase: NODE_URL });
        basicLog(`Send ITEM-SWORD done to : ${winnerAddress}`);
        await this.sendToTelegram(`Send ITEM-SWORD done to : ${winnerAddress}`);

        await this.sendToTelegram(`LAP ${lapId} PAID`);
        await setCacheData(`LAP_PAID_${lapId}`, true);
    }

    private getVeggTransactions(
        transfers: Array<{ amount: number; recipient: string }>,
    ): Array<InvokeScriptTransaction & WithId & WithProofs> {
        const batches = new Array<Array<{ amount: number; recipient: string }>>();
        for (let i = 0; i < transfers.length; i++) {
            const batchIdx = Math.trunc(i / 4);
            if (!batches[batchIdx]) batches[batchIdx] = [];
            batches[batchIdx].push(transfers[i]);
        }
        return batches.map((transfers) => {
            const result = transfers.map(({ amount, recipient }) => `${recipient}:${amount}`).join(';');
            return invokeScript(
                {
                    dApp: this.COUPONS_DAPP_ADDRESS,
                    call: {
                        function: 'addCouponsBatch',
                        args: [{ type: 'string', value: result }],
                    },
                    payment: [],
                },
                process.env.GAME_TRANSFER_SEED,
            );
        });
    }

    private mergeTransfers(left: Transfer[], right: Transfer[] = []): Transfer[] {
        const mergedTransfers: { [key: string]: number } = {};

        for (const transfers of [left, right]) {
            transfers.forEach((transfer) => {
                if (mergedTransfers[transfer.recipient]) mergedTransfers[transfer.recipient] += transfer.amount;
                else mergedTransfers[transfer.recipient] = transfer.amount;
            });
        }

        return Object.keys(mergedTransfers).map((recipient) => ({
            recipient,
            amount: mergedTransfers[recipient],
        }));
    }

    private async getDucksRewardsByLaps(lapIds: string[]): Promise<IReward[]> {
        const duckRewardsTable: {
            [key: string]: { [key: string]: { legacyReward: number; winsFactor: number; duckId: string } };
        } = {};

        for await (const lapId of lapIds) {
            const ducks: IDuckType[] = await DuckModel.find(
                {
                    [`stats.${lapId}.earned`]: { $exists: true, $gt: 0 },
                    [`stats.${lapId}.paid`]: { $in: [null, false] },
                },
                { _id: true, owner: true, [`stats.${lapId}`]: true, farmContract: true },
            )
                .lean()
                .exec();
            for (const duck of ducks) {
                if (!duckRewardsTable[duck.owner]) duckRewardsTable[duck.owner] = {};
                const duckLapSelectedFarm = duck.stats[lapId].selectedFarm || duck.farmContract;
                const duckLapReward = duck.stats[lapId].earned;
                const duckLapWinsFactor = duck.stats[lapId].winsFactor;

                if (!duckRewardsTable[duck.owner][duckLapSelectedFarm])
                    duckRewardsTable[duck.owner][duckLapSelectedFarm] = {
                        legacyReward: 0,
                        winsFactor: 0,
                        duckId: duck._id,
                    };

                duckRewardsTable[duck.owner][duckLapSelectedFarm].legacyReward += duckLapReward;
                duckRewardsTable[duck.owner][duckLapSelectedFarm].winsFactor += duckLapWinsFactor;
            }
        }

        return Object.keys(duckRewardsTable)
            .map((owner) =>
                Object.keys(duckRewardsTable[owner]).map((farmContract) => ({
                    farmContract,
                    address: owner,
                    reward: duckRewardsTable[owner][farmContract].legacyReward,
                    winsFactor: duckRewardsTable[owner][farmContract].winsFactor,
                    duckId: duckRewardsTable[owner][farmContract].duckId,
                })),
            )
            .flat(1);
    }

    private async getPlayersRewardsByLaps(lapId: string): Promise<{ winnerAddress: string; rewards: IReward[] }> {
        const playerRewardsTable: PlayerRewardsTable = {};
        const players: IPlayerType[] = await PlayerModel.find(
            {
                [`state.${lapId}.earned`]: { $exists: true, $gt: 0 },
                [`state.${lapId}.paid`]: { $in: [null, false] },
            },
            { address: true, [`state.${lapId}`]: true },
        )
            .lean()
            .exec();

        const max: IPlayerType = players.reduce((prev, current) =>
            prev && prev.state[lapId].wins > current.state[lapId].wins ? prev : current,
        );
        for (const player of players) {
            if (!playerRewardsTable[player.address]) playerRewardsTable[player.address] = {};
            const playerLapSelectedFarm = player.state[lapId].selectedFarm;
            const playerLapReward = player.state[lapId].earned;
            const playerLapWinsFactor = player.state[lapId].winsFactor;

            if (!playerRewardsTable[player.address][playerLapSelectedFarm])
                playerRewardsTable[player.address][playerLapSelectedFarm] = { legacyReward: 0, winsFactor: 0 };

            playerRewardsTable[player.address][playerLapSelectedFarm].legacyReward += Number(playerLapReward);
            playerRewardsTable[player.address][playerLapSelectedFarm].winsFactor += Number(playerLapWinsFactor);
        }
        const winnerAddress = max.address;

        const rewards: IReward[] = Object.keys(playerRewardsTable)
            .map((address) =>
                Object.keys(playerRewardsTable[address]).map((farmContract) => ({
                    farmContract,
                    address,
                    reward: playerRewardsTable[address][farmContract].legacyReward,
                    winsFactor: playerRewardsTable[address][farmContract].winsFactor,
                })),
            )
            .flat(1);

        return { winnerAddress, rewards };
    }

    private groupRewards(left: IReward[], right: IReward[]): { [key: string]: IReward[] } {
        const result: RewardResult = {};

        for (const rewards of [left, right]) {
            for (const reward of rewards) {
                if (!result[reward.farmContract]) {
                    result[reward.farmContract] = [];
                }
                result[reward.farmContract].push(reward);
            }
        }

        return result;
    }

    private mapRewardsToTransfers(rewards: IReward[]): Transfer[] {
        return rewards.map((item) => ({
            recipient: item.address,
            amount: Math.trunc(item.reward * 1e8),
        }));
    }

    private getTransfersAmount(transfers: Transfer[]): number {
        return transfers.reduce((acc, { amount }) => acc + amount, 0);
    }

    private mapWinsToReward(totalWinsFactor: number, pool: number, rewardsBatches: IReward[][]): void {
        for (const rewards of rewardsBatches) {
            for (const rewardItem of rewards) {
                rewardItem.reward = (rewardItem.winsFactor / totalWinsFactor) * pool;
            }
        }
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
