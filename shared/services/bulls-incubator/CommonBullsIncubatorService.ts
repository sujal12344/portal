import { int } from '../../utils';
import { getAddress } from '../../domain/constants';
import CommonAnimalsIncubatorService from '../animals-incubator/CommonAnimalsIncubatorService';
import { LastAnimalPrice } from '../animals-incubator/data-types';

const BULLS_INCUBATOR_DAPP_ADDRESS = getAddress('BULLS_INCUBATOR_DAPP');

abstract class CommonBullsIncubatorService extends CommonAnimalsIncubatorService {
    protected DAPP_ADDRESS = BULLS_INCUBATOR_DAPP_ADDRESS;
    ANIMAL_KEY = 'bull';

    // Override to fetch directly from node (avoidCache) since Bulls is new and not in backend cache
    fetchLastAnimalHatchPrice = async (): Promise<eggint> => {
        const lastPrice = await this.fetchDataByKey<LastAnimalPrice>(`bull_last_price`, { avoidCache: true });
        console.log('Last bull hatch price:', { lastPrice });
        return int(lastPrice?.value ?? 0);
    };
}

export default CommonBullsIncubatorService;
