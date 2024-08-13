import { CANINE_GENERATION_NAMES } from '$shared/constants/canines';
import { getAddress } from '$shared/domain/constants';
import { ANIMAL_PREFIXES } from '$shared/enums';
import CommonAnimalsBreedingService from '$shared/services/animals-breeding/CommonAnimalsBreedingService';
import { AnimalBreedingDataMatch } from '$shared/types/animals';

import { DUXPLORER_URL } from '../constants';

import assetsService from './AssetsService';
import helperService from './HelperService';
import transactionService from './TransactionService';

const CANINES_BREEDER_DAPP = getAddress('CANINES_BREEDER_DAPP');
const CANINES_INCUBATOR_DAPP_ADDRESS = getAddress('CANINES_INCUBATOR_DAPP');

class BackendCanineBreedingService extends CommonAnimalsBreedingService {
    GENERATION_NAMES = CANINE_GENERATION_NAMES;

    DUXPLORER_URL = DUXPLORER_URL;

    helperService = helperService;

    transactionService = transactionService;

    assetsService = assetsService;

    DAPP_ADDRESS = CANINES_BREEDER_DAPP;

    INCUBATOR_DAPP_ADDRESS = CANINES_INCUBATOR_DAPP_ADDRESS;

    ANIMAL_PREFIXES: ANIMAL_PREFIXES.CANI;

    protected ANIMAL_BREEDING_DATA_MATCH = AnimalBreedingDataMatch.CANINE;
}

const canineBreedingService = new BackendCanineBreedingService();

export default canineBreedingService;
