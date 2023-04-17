import CommonBreedingService from '$shared/services/breeding';

import { DUXPLORER_URL } from '../constants';

import assetsService from './AssetsService';
import helperService from './HelperService';
import transactionService from './TransactionService';

class BackendBreedingService extends CommonBreedingService {
    DUXPLORER_URL = DUXPLORER_URL;

    helperService = helperService;

    transactionService = transactionService;

    assetsService = assetsService;
}

const breedingService = new BackendBreedingService();

export default breedingService;
