import type { HatchingTurtlesParams } from '../../types';
import { isAddress } from '../../domain/guards';
import { getAddress } from '../../domain/constants';
import { collectContractDataToObject } from '../../domain/contract-data';
import { int, split, urlString, withCache } from '../../utils';
import AbstractDataFetcher from '../AbstractDataFetcher';
import type { GenotypeAmount, HatchingStatus, HatchingFinishHeight, LastTurtlesPrice, TurtleId } from './data-types';

const TURTLES_INCUBATOR_DAPP_ADDRESS = getAddress('TURTLES_INCUBATOR_DAPP');

abstract class CommonTurtlesIncubatorService extends AbstractDataFetcher {
    protected DAPP_ADDRESS = TURTLES_INCUBATOR_DAPP_ADDRESS;

    fetchGenotypeAmounts = withCache(
        (): Promise<GenotypeAmount[]> => this.fetchDataMatch<GenotypeAmount>('stats_.*?_amount'),
        60_000,
    );

    fetchTurtleIdByHatchTx = async (address: addressId, hatchTxId: txId): Promise<TurtleId | undefined> =>
        this.fetchDataByKey<TurtleId>(`${address}_${hatchTxId}_di`);

    fetchHatchingTurtlesParams = async (address: addressId): Promise<HatchingTurtlesParams[]> => {
        if (!isAddress(address)) {
            return [];
        }

        const params = await this.fetchDataMatch<TurtleId | HatchingStatus | HatchingFinishHeight>(`${address}_.*?`, {
            avoidCache: true,
        });

        const paramsObject = collectContractDataToObject(params);

        return params.reduce((res: HatchingTurtlesParams[], { key, value }) => {
            const [, txId, param] = split(key, '_');

            if (param === 'status' && value === 'HATCHING_STARTED') {
                res.push({
                    txId,
                    address,
                    turtleId: paramsObject[`${address}_${txId}_di`],
                    finishHeight: paramsObject[`${address}_${txId}_fh`],
                    status: paramsObject[`${address}_${txId}_status`],
                });
            }

            return res;
        }, []);
    };

    fetchLastTurtleHatchPrice = async (): Promise<eggint> => {
        const lastPrice = await this.fetchDataByKey<LastTurtlesPrice>('turtle_last_price');

        return int(lastPrice?.value ?? 0);
    };

    getStaticKeys = async (): Promise<{
        typesAmount: number;
        totalTRTLsAmount: number;
        discountCoefficient: number;
    }> => {
        const { data: keys } = await this.helperService.fetchData(
            urlString(`addresses/data/${TURTLES_INCUBATOR_DAPP_ADDRESS}`, {
                key: ['turtle_amount', 'discountCoefficient'],
            }),
        );

        return keys.reduce(
            (acc, { key, value }) => {
                switch (key) {
                    case 'turtle_amount':
                        acc.totalTRTLsAmount = value;
                        break;
                    case 'discountCoefficient':
                        acc.discountCoefficient = value;
                        break;
                }
                return acc;
            },
            { discountCoefficient: 0, typesAmount: 4, totalTRTLsAmount: 0 },
        );
    };
}

export default CommonTurtlesIncubatorService;
