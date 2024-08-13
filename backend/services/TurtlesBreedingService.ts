import { ANIMAL_PREFIXES } from '$shared/enums';
import CommonTurtlesBreedingService from '$shared/services/turtles-breeding';
import { AnimalBreedingDataMatch } from '$shared/types/animals';

import { DUXPLORER_URL } from '../constants';

import assetsService from './AssetsService';
import helperService from './HelperService';
import transactionService from './TransactionService';

class BackendTurtlesBreedingService extends CommonTurtlesBreedingService {
    ANIMAL_PREFIXES = ANIMAL_PREFIXES.TURTLE;

    DUXPLORER_URL = DUXPLORER_URL;

    helperService = helperService;

    transactionService = transactionService;

    assetsService = assetsService;

    protected ANIMAL_BREEDING_DATA_MATCH = AnimalBreedingDataMatch.TURTLE;
}

const turtlesBreedingService = new BackendTurtlesBreedingService();

export default turtlesBreedingService;
