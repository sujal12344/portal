import { getAddress } from '$shared/domain/constants';
import { ANIMAL_PREFIXES } from '$shared/enums';
import CommonAnimalsBreedingService from '$shared/services/animals-breeding/CommonAnimalsBreedingService';
import { AnimalBreedingDataMatch } from '$shared/types/animals';

import { DUXPLORER_URL } from '../constants';

import assetsService from './AssetsService';
import helperService from './HelperService';
import transactionService from './TransactionService';

const FELINES_BREEDER_DAPP = getAddress('FELINES_BREEDER_DAPP');
const FELINES_INCUBATOR_DAPP = getAddress('FELINES_INCUBATOR_DAPP');

class BackendFelineBreedingService extends CommonAnimalsBreedingService {
    DUXPLORER_URL = DUXPLORER_URL;

    helperService = helperService;

    transactionService = transactionService;

    assetsService = assetsService;

    DAPP_ADDRESS = FELINES_BREEDER_DAPP;

    INCUBATOR_DAPP_ADDRESS = FELINES_INCUBATOR_DAPP;

    ANIMAL_PREFIXES: ANIMAL_PREFIXES.FELI;

    protected ANIMAL_BREEDING_DATA_MATCH = AnimalBreedingDataMatch.FELINE;
}

const felineBreedingService = new BackendFelineBreedingService();

export default felineBreedingService;
