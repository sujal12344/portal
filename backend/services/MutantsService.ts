import CommonMutantsService from '$shared/services/mutants/CommonMutantsService';
import { API_URL, APP_URL, IMAGES_SERVICE_URL } from '../constants';
import helperService from './HelperService';
import mutantsBreedingService from './MutantsBreedingService';
import assetsService from './AssetsService';
import auctionService from './AuctionService';
import mutantsFarmingService from './MutantsFarmingService';
import scanService from './ScanService';

class BackendMutantsService extends CommonMutantsService {
    helperService = helperService;

    mutantsBreedingService = mutantsBreedingService;

    mutantsFarmingService = mutantsFarmingService;

    auctionService = auctionService;

    assetsService = assetsService;

    scanService = scanService;

    IMAGES_SERVICE_URL = IMAGES_SERVICE_URL;

    APP_URL = APP_URL;

    API_URL = API_URL;
}

const mutantsService = new BackendMutantsService();

export default mutantsService;
