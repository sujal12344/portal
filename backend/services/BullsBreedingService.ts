import { getAddress } from '$shared/domain/constants';
import { ANIMAL_PREFIXES } from '$shared/enums';
import CommonAnimalsBreedingService from '$shared/services/animals-breeding/CommonAnimalsBreedingService';
import { AnimalBreedingDataMatch } from '$shared/types/animals';

import { DUXPLORER_URL } from '../constants';

import assetsService from './AssetsService';
import helperService from './HelperService';
import transactionService from './TransactionService';

const BULLS_BREEDER_DAPP = getAddress('BULLS_BREEDER_DAPP');
const BULLS_INCUBATOR_DAPP = getAddress('BULLS_INCUBATOR_DAPP');

class BackendBullsBreedingService extends CommonAnimalsBreedingService {
    DUXPLORER_URL = DUXPLORER_URL;

    helperService = helperService;

    transactionService = transactionService;

    assetsService = assetsService;

    DAPP_ADDRESS = BULLS_BREEDER_DAPP;

    INCUBATOR_DAPP_ADDRESS = BULLS_INCUBATOR_DAPP;

    ANIMAL_PREFIXES: ANIMAL_PREFIXES.BULL;

    protected ANIMAL_BREEDING_DATA_MATCH = AnimalBreedingDataMatch.BULL;
}

const bullsBreedingService = new BackendBullsBreedingService();

export default bullsBreedingService;
