import CommonMutantsBreedingService from '$shared/services/mutants-breeding/CommonMutantsBreedingService';
import { DUXPLORER_URL } from '../constants';
import assetsService from './AssetsService';
import helperService from './HelperService';
import transactionService from './TransactionService';

class BackendMutantsBreedingService extends CommonMutantsBreedingService {
    DUXPLORER_URL = DUXPLORER_URL;

    helperService = helperService;

    transactionService = transactionService;

    assetsService = assetsService;
}

const mutantsBreedingService = new BackendMutantsBreedingService();

export default mutantsBreedingService;
