import { getAddress } from '../../domain/constants';
import CommonAnimalsIncubatorService from '../animals-incubator/CommonAnimalsIncubatorService';

const EAGLES_INCUBATOR_DAPP_ADDRESS = getAddress('EAGLES_INCUBATOR_DAPP');

abstract class CommonEaglesIncubatorService extends CommonAnimalsIncubatorService {
    protected DAPP_ADDRESS = EAGLES_INCUBATOR_DAPP_ADDRESS;
    ANIMAL_KEY = 'eagl';
}

export default CommonEaglesIncubatorService;
