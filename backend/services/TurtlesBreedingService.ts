import CommonTurtlesBreedingService from '$shared/services/turtles-breeding';

import { DUXPLORER_URL } from '../constants';

import assetsService from './AssetsService';
import helperService from './HelperService';
import transactionService from './TransactionService';

class BackendTurtlesBreedingService extends CommonTurtlesBreedingService {
    DUXPLORER_URL = DUXPLORER_URL;

    helperService = helperService;

    transactionService = transactionService;

    assetsService = assetsService;
}

const turtlesBreedingService = new BackendTurtlesBreedingService();

export default turtlesBreedingService;
