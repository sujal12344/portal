import CommonPeteService from '$shared/services/pete';

import { IMAGES_SERVICE_URL } from '$/constants';
import { API_URL } from '$/constants/urls';

import assetsService from '../assets';
import auctionService from '../auctions';
import helperService from '../helper';

class FrontendPeteService extends CommonPeteService {
    helperService = helperService;

    assetsService = assetsService;

    API_URL = API_URL;

    auctionService = auctionService;

    IMAGES_SERVICE_URL = IMAGES_SERVICE_URL;
}

export default FrontendPeteService;
