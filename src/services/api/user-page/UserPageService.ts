import { getAddress, getAssetID } from '$shared/domain/constants';

import collectiveFarmService from '$/services/api/collective-farm';
import transactionService from '$/services/api/transaction';

import type { IUserPageHistory } from './types';
import { InvokeTransaction } from '$shared/types/cache-api';
import { ASSET } from '$shared/constants';
import { getEnv } from '$shared/utils';

const EGG_ASSET_ID = getAssetID('EGG');
const OLD_EGG_ASSET_ID = getAssetID('OLD_EGG');
const STOLEN_EGG_ASSET_ID = getAssetID('STOLEN_EGG');
const SPICE_ASSET_ID = getAssetID('SPICE');
const PETE_ASSET_ID = getAssetID('PETE');
const PUZZLE_ASSET_ID = getAssetID('PUZZLE');

// Duck-related addresses
const AUCTION_DAPP_ADDRESS = getAddress('AUCTION_DAPP');
const BABY_DUCKS_DAPP_ADDRESS = getAddress('BABY_DUCKS_DAPP');
const VEGG_FARMING_DAPP_ADDRESS = getAddress('VEGG_FARMING_DAPP');
const DUCK_FARMING_DAPP_ADDRESS = getAddress('DUCK_FARMING_DAPP');
const DUCK_HOUSE_DAPP_ADDRESS = getAddress('DUCK_HOUSE_DAPP');
const XMAS_STBLE_DAPP_ADDRESS = getAddress('XMAS_STBLE_DAPP');
const MANTLE_DAPP_ADDRESS = getAddress('MANTLE_DAPP');
const DUCK_INCUBATOR_DAPP_ADDRESS = getAddress('DUCK_INCUBATOR_DAPP');
const DUCK_REBIRTH_DAPP_ADDRESS = getAddress('DUCK_REBIRTH_DAPP');
const DUCK_BREEDER_DAPP_ADDRESS = getAddress('DUCK_BREEDER_DAPP');
const MEGA_DUCK_HOUSE_DAPP_ADDRESS = getAddress('MEGA_DUCK_HOUSE_DAPP');

// Turtle-related addresses
const TURTLES_INCUBATOR_DAPP_ADDRESS = getAddress('TURTLES_INCUBATOR_DAPP');
const TURTLES_BREEDER_DAPP_ADDRESS = getAddress('TURTLES_BREEDER_DAPP');
const TURTLES_FARMING_DAPP_ADDRESS = getAddress('TURTLES_FARMING_DAPP');
const TURTLE_REBIRTH_DAPP_ADDRESS = getAddress('TURTLE_REBIRTH_DAPP');

// Mutant-related addresses
const MUTANTS_BREEDER_DAPP_ADDRESS = getAddress('MUTANTS_BREEDER_DAPP');
const MUTANTS_FARMING_DAPP_ADDRESS = getAddress('MUTANTS_FARMING_DAPP');

// Canine-related addresses
const CANINES_INCUBATOR_DAPP_ADDRESS = getAddress('CANINES_INCUBATOR_DAPP');
const CANINES_BREEDER_DAPP_ADDRESS = getAddress('CANINES_BREEDER_DAPP');
const CANINES_FARMING_DAPP_ADDRESS = getAddress('CANINES_FARMING_DAPP');
const CANINE_REBIRTH_DAPP_ADDRESS = getAddress('CANINE_REBIRTH_DAPP');

// Feline-related addresses
const FELINES_INCUBATOR_DAPP_ADDRESS = getAddress('FELINES_INCUBATOR_DAPP');
const FELINES_BREEDER_DAPP_ADDRESS = getAddress('FELINES_BREEDER_DAPP');
const FELINES_FARMING_DAPP_ADDRESS = getAddress('FELINES_FARMING_DAPP');
const FELINE_REBIRTH_DAPP_ADDRESS = getAddress('FELINE_REBIRTH_DAPP');

// Eagle-related addresses
const EAGLES_INCUBATOR_DAPP_ADDRESS = getAddress('EAGLES_INCUBATOR_DAPP');
const EAGLES_BREEDER_DAPP_ADDRESS = getAddress('EAGLES_BREEDER_DAPP');
const EAGLES_FARMING_DAPP_ADDRESS = getAddress('EAGLES_FARMING_DAPP');
const EAGLE_REBIRTH_DAPP_ADDRESS = getAddress('EAGLE_REBIRTH_DAPP');

// Bull-related addresses
const BULLS_INCUBATOR_DAPP_ADDRESS = getAddress('BULLS_INCUBATOR_DAPP');
const BULLS_BREEDER_DAPP_ADDRESS = getAddress('BULLS_BREEDER_DAPP');
const BULLS_FARMING_DAPP_ADDRESS = getAddress('BULLS_FARMING_DAPP');

// Other addresses
const HUNT_DAPP_ADDRESS = getAddress('HUNT_DAPP');
const LOOT_BOXES_DAPP_ADDRESS = getAddress('LOOT_BOXES_DAPP');
const COUPONS_DAPP = getAddress('COUPONS_DAPP');

class UserPageService {
    getMethodsForHistory = (): { [key: string]: { [key2: string]: string } } => ({
        [DUCK_INCUBATOR_DAPP_ADDRESS]: {
            startDuckHatching: 'methods.duck_hatching_started',
        },
        [TURTLES_INCUBATOR_DAPP_ADDRESS]: {
            startTRTLHatching: 'methods.turtle_hatching_started',
        },
        [CANINES_INCUBATOR_DAPP_ADDRESS]: {
            startHatching: 'methods.canine_hatching_started',
        },
        [FELINES_INCUBATOR_DAPP_ADDRESS]: {
            startHatching: 'methods.feline_hatching_started',
        },
        [EAGLES_INCUBATOR_DAPP_ADDRESS]: {
            startHatching: 'methods.eagle_hatching_started',
        },
        [BULLS_INCUBATOR_DAPP_ADDRESS]: {
            startHatching: 'methods.bull_hatching_started',
        },
        [DUCK_BREEDER_DAPP_ADDRESS]: {
            startBreeding: 'methods.duck_breeding_started',
        },
        [TURTLES_BREEDER_DAPP_ADDRESS]: {
            startTRTLBreeding: 'methods.turtle_breeding_started',
        },
        [CANINES_BREEDER_DAPP_ADDRESS]: {
            startBreeding: 'methods.canine_breeding_started',
        },
        [FELINES_BREEDER_DAPP_ADDRESS]: {
            startBreeding: 'methods.feline_breeding_started',
        },
        [EAGLES_BREEDER_DAPP_ADDRESS]: {
            startBreeding: 'methods.eagle_breeding_started',
        },
        [BULLS_BREEDER_DAPP_ADDRESS]: {
            startBreeding: 'methods.bull_breeding_started',
        },
        [MUTANTS_BREEDER_DAPP_ADDRESS]: {
            startBreeding: 'methods.mutant_breeding_started',
        },
        [AUCTION_DAPP_ADDRESS]: {
            instantBuy: 'methods.nft_bought',
        },
        [DUCK_FARMING_DAPP_ADDRESS]: {
            claimReward: 'methods.duck_farming_reward_claimed',
            unstakeNFT: 'methods.duck_farming_reward_claimed',
            buyPerch: 'methods.perch_bought',
        },
        [VEGG_FARMING_DAPP_ADDRESS]: {
            claimReward: 'methods.duck_farming_reward_claimed_vegg',
            unstakeNFT: 'methods.duck_farming_reward_claimed_vegg',
            buyPerch: 'methods.vperch_bought',
        },
        [DUCK_HOUSE_DAPP_ADDRESS]: {
            claimReward: 'methods.duck_farming_reward_claimed',
            unstakeNFT: 'methods.duck_farming_reward_claimed',
        },
        [MEGA_DUCK_HOUSE_DAPP_ADDRESS]: {
            claimReward: 'methods.duck_farming_reward_claimed',
            unstakeNFT: 'methods.duck_farming_reward_claimed',
        },
        [XMAS_STBLE_DAPP_ADDRESS]: {
            claimReward: 'methods.duck_farming_reward_claimed',
            unstakeNFT: 'methods.duck_farming_reward_claimed',
        },
        [TURTLES_FARMING_DAPP_ADDRESS]: {
            claimReward: 'methods.turtle_farming_reward_claimed',
            unstakeNFT: 'methods.turtle_farming_reward_claimed',
            buyBeach: 'methods.beach_bought',
        },
        [MUTANTS_FARMING_DAPP_ADDRESS]: {
            claimReward: 'methods.mutant_farming_reward_claimed',
            unstakeNFT: 'methods.mutant_farming_reward_claimed',
            buyMutuarium: 'methods.mutarium_bought',
        },
        [CANINES_FARMING_DAPP_ADDRESS]: {
            claimReward: 'methods.canine_farming_reward_claimed',
            unstakeNFT: 'methods.canine_farming_reward_claimed',
            buyPerch: 'methods.docking_bought',
        },
        [FELINES_FARMING_DAPP_ADDRESS]: {
            claimReward: 'methods.feline_farming_reward_claimed',
            unstakeNFT: 'methods.feline_farming_reward_claimed',
            buyPerch: 'methods.battleground_bought',
        },
        [EAGLES_FARMING_DAPP_ADDRESS]: {
            claimReward: 'methods.eagle_farming_reward_claimed',
            unstakeNFT: 'methods.eagle_farming_reward_claimed',
            buyPerch: 'methods.garage_bought',
        },
        [BULLS_FARMING_DAPP_ADDRESS]: {
            claimReward: 'methods.bull_farming_reward_claimed',
            unstakeNFT: 'methods.bull_farming_reward_claimed',
            buyPerch: 'methods.stables_bought',
        },
        [DUCK_REBIRTH_DAPP_ADDRESS]: {
            initRebirth: 'methods.duck_rebirth_started',
        },
        [TURTLE_REBIRTH_DAPP_ADDRESS]: {
            initRebirth: 'methods.turtle_rebirth_started',
        },
        [CANINE_REBIRTH_DAPP_ADDRESS]: {
            initRebirth: 'methods.canine_rebirth_started',
        },
        [FELINE_REBIRTH_DAPP_ADDRESS]: {
            initRebirth: 'methods.feline_rebirth_started',
        },
        [EAGLE_REBIRTH_DAPP_ADDRESS]: {
            initRebirth: 'methods.eagle_rebirth_started',
        },
        [BABY_DUCKS_DAPP_ADDRESS]: {
            buyDuckling: 'methods.duckling_bought',
            feedDuckling: 'methods.fed_duckling',
        },
        [LOOT_BOXES_DAPP_ADDRESS]: {
            buyArtefact: 'methods.bought_loot_box',
        },
        [MANTLE_DAPP_ADDRESS]: {
            buyArtefact: 'methods.mantle_buy',
            upgradeMantle: 'methods.mantle_upgrade',
        },
        [HUNT_DAPP_ADDRESS]: {
            buyAccessItem: 'methods.ar_glasses_bought',
            buyAccessItemAndLockDuck: 'methods.ar_glasses_bought',
        },
        collectiveFarms: {
            provideLiquidity: 'methods.liquidity_providing',
        },
    });

    getUserPageHistory = async (address: string): Promise<IUserPageHistory[]> => {
        const collectiveFarms = await collectiveFarmService.getCollectiveFarms();
        const collectiveFarmsByContract = collectiveFarms.reduce((acc, farm) => {
            acc[farm.contract] = farm;
            return acc;
        }, {});

        const transactions = await this.getInvokesWithDucks(address, collectiveFarmsByContract);
        const methods = this.getMethodsForHistory();

        const txMap = new Map<
            string,
            { id: string; operation: string; date: Date; balance: { amount: number; token: string }[] }
        >();

        for (const { invoke, timestamp, txId, balanceUpdates, dataEntryUpdates } of transactions) {
            const title =
                invoke.functionName === 'provideLiquidity'
                    ? collectiveFarmsByContract[invoke.dApp].name + methods.collectiveFarms.provideLiquidity
                    : methods[invoke.dApp][invoke.functionName];
            const date = new Date(timestamp);

            if (!txMap.has(txId)) {
                txMap.set(txId, {
                    id: txId,
                    operation: title,
                    date,
                    balance: [],
                });
            }
            const entry = txMap.get(txId)!;

            const payments = ['claimReward', 'unstakeNFT', 'unstakeJackpot'].includes(invoke.functionName)
                ? balanceUpdates
                      .filter((u) => u.address === address && [EGG_ASSET_ID, OLD_EGG_ASSET_ID].includes(u.assetId))
                      .map((u) => ({ assetId: u.assetId, amount: (u.after - u.before) / 1e8 }))
                : (invoke.payments || [])
                      .filter((p) =>
                          [
                              EGG_ASSET_ID,
                              OLD_EGG_ASSET_ID,
                              STOLEN_EGG_ASSET_ID,
                              SPICE_ASSET_ID,
                              PETE_ASSET_ID,
                              PUZZLE_ASSET_ID,
                              null,
                          ].includes(p.assetId),
                      )
                      .map((p) => ({ assetId: p.assetId, amount: Number(p.amount) / 1e8 }));

            for (const payment of payments) {
                const assetName =
                    Object.entries(ASSET[getEnv().toUpperCase()]).find(([_, v]) => v === payment.assetId)?.[0] ||
                    'WAVES';
                const amount = -payment.amount;

                if (assetName === 'WAVES' && payment.amount <= 1e-4) continue; // probably a fee.
                entry.balance.push({ amount: amount, token: assetName });
            }

            for (const balance of balanceUpdates) {
                const profit = (balance.after - balance.before) / 1e8;
                if (profit > 1e-2 && balance.address === address) {
                    const assetName =
                        Object.entries(ASSET[getEnv().toUpperCase()]).find(([_, v]) => v === balance.assetId)?.[0] ||
                        'WAVES';
                    entry.balance.push({ amount: profit, token: assetName });
                }
            }

            const vEGGData = dataEntryUpdates.find((d) => d.address === COUPONS_DAPP && d.key.endsWith('_active'));
            if (vEGGData) {
                const diff = (Number(vEGGData.value || 0) - Number(vEGGData.oldValue || 0)) / 1e8;
                if (diff !== 0) {
                    entry.balance.push({ amount: diff, token: 'VEGG' });
                }
            }
        }

        const transactionParams = Array.from(txMap.values()).sort((a, b) => b.date.getTime() - a.date.getTime());

        const result: IUserPageHistory[] = [];
        const farms = await collectiveFarmService.getCollectiveFarms();
        const massTransfers = await transactionService.getMassTransfer(address);
        const payments = await collectiveFarmService.getCollectiveFarmRewards(address);

        payments.forEach((payment) => {
            result.push({
                id: payment.id,
                balance: [{ amount: payment.amount / 1e8, token: 'EGG' }],
                operation: `Dividends from ${farms.find((f) => f.contract === payment.collectiveFarm)?.title}`,
                date: new Date(payment.timestamp),
            });
        });

        massTransfers.forEach((mt) => {
            const farm = farms.find((f) => f.shareAssetId === mt.assetId);
            if (farm) {
                result.push({
                    id: mt.id,
                    balance: [
                        { amount: mt.transfers.find((t) => t.recipient === address)?.amount || 0, token: farm.title },
                    ],
                    operation: 'Winning reward',
                    date: new Date(mt.timestamp),
                });
            }
        });

        transactionParams.forEach((tp) => {
            result.push({
                id: tp.id,
                balance: tp.balance,
                operation: tp.operation,
                date: tp.date,
            });
        });

        return result.sort((a, b) => b.date.getTime() - a.date.getTime());
    };

    getInvokesWithDucks = async (
        address: string,
        collectiveFarmsByContract: { [key: string]: unknown },
    ): Promise<InvokeTransaction[]> => {
        const methods = this.getMethodsForHistory();

        const dAppFunctionPairs: [string, string][] = [];

        for (const dApp in methods) {
            if (dApp === 'collectiveFarms') continue;
            for (const func in methods[dApp]) {
                dAppFunctionPairs.push([dApp, func]);
            }
        }

        const collectiveFunctions = Object.keys(methods.collectiveFarms || {});
        const collectiveDApps = Object.keys(collectiveFarmsByContract);

        const dApps = [...new Set([...dAppFunctionPairs.map(([dApp]) => dApp), ...collectiveDApps])];

        const functionNames = [...new Set([...dAppFunctionPairs.map(([, func]) => func), ...collectiveFunctions])];

        const size = 300;
        let page = 1;
        let allTxs: InvokeTransaction[] = [];
        let fetchedCount: number;

        do {
            const { data } = await transactionService.fetchInvokeScripts(
                {
                    sender: address,
                    dApp: dApps,
                    functionName: functionNames,
                },
                {
                    page,
                    size,
                },
            );
            fetchedCount = data.length;
            allTxs = allTxs.concat(data);
            page++;
        } while (fetchedCount === size && allTxs.length <= 500);

        return allTxs;
    };
}

export default UserPageService;
