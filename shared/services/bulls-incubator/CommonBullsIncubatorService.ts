import { getAddress } from '../../domain/constants';
import CommonAnimalsIncubatorService from '../animals-incubator/CommonAnimalsIncubatorService';

const BULLS_INCUBATOR_DAPP_ADDRESS = getAddress('BULLS_INCUBATOR_DAPP');

abstract class CommonBullsIncubatorService extends CommonAnimalsIncubatorService {
    protected DAPP_ADDRESS = BULLS_INCUBATOR_DAPP_ADDRESS;
    ANIMAL_KEY = 'bull';
}

export default CommonBullsIncubatorService;
