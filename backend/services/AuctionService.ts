import CommonAuctionService from '$shared/services/auction';

import helperService from './HelperService';

class BackendAuctionService extends CommonAuctionService {
    helperService = helperService;
}

const auctionService = new BackendAuctionService();

export default auctionService;
