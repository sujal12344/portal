import CommonPeteService from '$shared/services/pete/CommonPeteService';
import assetsService from './AssetsService';
import helperService from './HelperService';
import auctionService from './AuctionService';

class BackendPeteService extends CommonPeteService {
    helperService = helperService;

    assetsService = assetsService;

    API_URL = this.API_URL;

    auctionService = auctionService;

    IMAGES_SERVICE_URL = this.IMAGES_SERVICE_URL;
}

const peteService = new BackendPeteService();

export default peteService;
