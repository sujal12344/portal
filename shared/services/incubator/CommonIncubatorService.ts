import type { HatchingDuckParams } from '../../types';
import { isAddress } from '../../domain/guards';
import { getAddress } from '../../domain/constants';
import { collectContractDataToObject } from '../../domain/contract-data';
import { int, split, withCache } from '../../utils';
import AbstractDataFetcher from '../AbstractDataFetcher';
import type { DuckId, GenotypeAmount, HatchingFinishHeight, HatchingStatus, LastDucksPrice } from './data-types';

const INCUBATOR_DAPP_ADDRESS = getAddress('INCUBATOR_DAPP');

abstract class CommonIncubatorService extends AbstractDataFetcher {
    protected DAPP_ADDRESS = INCUBATOR_DAPP_ADDRESS;

    fetchGenotypeAmounts = withCache(
        (): Promise<GenotypeAmount[]> => this.fetchDataMatch<GenotypeAmount>('stats_.*?_amount'),
        60_000,
    );

    fetchDuckIdByHatchTx = async (address: addressId, hatchTxId: txId): Promise<DuckId | undefined> =>
        this.fetchDataByKey<DuckId>(`${address}_${hatchTxId}_di`);

    fetchHatchingDucksParams = async (address: addressId): Promise<HatchingDuckParams[]> => {
        if (!isAddress(address)) {
            return [];
        }

        const params = await this.fetchDataMatch<DuckId | HatchingStatus | HatchingFinishHeight>(`${address}_.*?`);

        const paramsObject = collectContractDataToObject(params);

        return params.reduce((res: HatchingDuckParams[], { key, value }) => {
            const [, txId, param] = split(key, '_');

            if (param === 'status' && value === 'HATCHING_STARTED') {
                res.push({
                    txId,
                    address,
                    duckId: paramsObject[`${address}_${txId}_di`],
                    finishHeight: paramsObject[`${address}_${txId}_fh`],
                    status: paramsObject[`${address}_${txId}_status`],
                });
            }

            return res;
        }, []);
    };

    fetchLastDuckHatchPrice = async (): Promise<eggint> => {
        const lastPrice = await this.fetchDataByKey<LastDucksPrice>('ducks_last_price');

        return int((lastPrice?.value ?? 0) * 1e6);
    };
}

export default CommonIncubatorService;
