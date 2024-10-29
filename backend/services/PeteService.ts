import CommonPeteService from '$shared/services/pete/CommonPeteService';
import assetsService from './AssetsService';
import auctionService from './AuctionService';
import helperService from './HelperService';

class BackendPeteService extends CommonPeteService {
    helperService = helperService;

    assetsService = assetsService;

    API_URL = this.API_URL;

    auctionService = auctionService;

    IMAGES_SERVICE_URL = this.IMAGES_SERVICE_URL;
}

const peteService = new BackendPeteService();

export default peteService;
