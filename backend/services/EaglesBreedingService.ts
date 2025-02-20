import { getAddress } from '$shared/domain/constants';
import { ANIMAL_PREFIXES } from '$shared/enums';
import CommonAnimalsBreedingService from '$shared/services/animals-breeding/CommonAnimalsBreedingService';
import { AnimalBreedingDataMatch } from '$shared/types/animals';

import { DUXPLORER_URL } from '../constants';

import assetsService from './AssetsService';
import helperService from './HelperService';
import transactionService from './TransactionService';

const EAGLES_BREEDER_DAPP = getAddress('EAGLES_BREEDER_DAPP');
const EAGLES_INCUBATOR_DAPP = getAddress('EAGLES_INCUBATOR_DAPP');

class BackendEagleBreedingService extends CommonAnimalsBreedingService {
    DUXPLORER_URL = DUXPLORER_URL;

    helperService = helperService;

    transactionService = transactionService;

    assetsService = assetsService;

    DAPP_ADDRESS = EAGLES_BREEDER_DAPP;

    INCUBATOR_DAPP_ADDRESS = EAGLES_INCUBATOR_DAPP;

    ANIMAL_PREFIXES: ANIMAL_PREFIXES.EAGL;

    protected ANIMAL_BREEDING_DATA_MATCH = AnimalBreedingDataMatch.EAGLE;
}

const eagleBreedingService = new BackendEagleBreedingService();

export default eagleBreedingService;
