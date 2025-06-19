import { address } from '@waves/ts-lib-crypto';
import type { DataTransactionEntry } from '@waves/ts-types';
import * as wt from '@waves/waves-transactions';

import { getAddress } from '$shared/domain/constants';
import { getDataKeyPart } from '$shared/domain/contract-data';
import type { ContractIntegerData } from '$shared/types';
import { chunkUpBy, toRecord, urlString } from '$shared/utils';

import { NODE_URL } from '../constants';
import cacheService from './CacheService';
import collectiveFarmService from './CollectiveFarmService';
import helperService from './HelperService';

const DUCK_FARMING_DAPP_ADDRESS = getAddress('DUCK_FARMING_DAPP');
const MANTLE_DAPP_ADDRESS = getAddress('MANTLE_DAPP');
const HUNT_DAPP_ADDRESS = getAddress('HUNT_DAPP');

class VotingPowerService {
    async updateVotingPower(seed: string, data: DataTransactionEntry[]): Promise<string> {
        const signedDataTx = wt.data({ data, additionalFee: 500000 }, seed);

        await wt.broadcast(signedDataTx, NODE_URL);
        await wt.waitForTx(signedDataTx.id, {
            apiBase: NODE_URL,
        });

        return `https://classic.wavesexplorer.com/tx/${signedDataTx.id}`;
    }

    async updateVotingPowers(seed: string) {
        const scAddress = address(seed);
        const [ducks, collectiveFarms, { data: previousVotes }] = await Promise.all([
            cacheService.fetchLockedOnAddressesDucks(
                [DUCK_FARMING_DAPP_ADDRESS, MANTLE_DAPP_ADDRESS, HUNT_DAPP_ADDRESS],
                {
                    size: 100_000,
                },
            ),
            collectiveFarmService.getCollectiveFarms(),
            helperService.fetchData<Array<ContractIntegerData<`user_${addressId}_vote-power`>>>(
                urlString(`addresses/data/${scAddress}`, { matches: 'user_.*?_vote-power' }),
            ),
        ]);

        const success = [];
        const errors = [];
        const failure = [];

        const previousValuesRecord = toRecord(previousVotes, getDataKeyPart(1), ({ value }) => value);

        const votePowerMap = ducks.data.reduce(
            (map, { owner, oldRarity }) => map.set(owner, map.has(owner) ? map.get(owner) + oldRarity : oldRarity),
            new Map(),
        );

        const dataTxValues = [...votePowerMap.entries()].reduce(
            (result: DataTransactionEntry[], [owner, votePower]) => {
                if (owner in previousValuesRecord && previousValuesRecord[owner] === votePower) {
                    return result;
                }
                result.push({
                    key: `user_${owner}_vote-power`,
                    type: 'integer',
                    value: collectiveFarms.includes(owner) ? 0 : Math.round(votePower * 1e8),
                });

                return result;
            },
            [],
        );

        const batches = chunkUpBy(99, dataTxValues);

        for (const batch of batches) {
            try {
                // eslint-disable-next-line no-await-in-loop
                success.push(await this.updateVotingPower(seed, batch));
            } catch (e) {
                failure.push(...batch);
                errors.push(e);
            }
        }

        return {
            success,
            failure,
            errors,
        };
    }
}

const votingPowerService = new VotingPowerService();

export default votingPowerService;
