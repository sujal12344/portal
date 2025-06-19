import CommonMantleService from '$shared/services/mantle';
import assetsService from './api/assets';
import helperService from './api/helper';

class FrontendMantleService extends CommonMantleService {
    helperService = helperService;

    assetsService = assetsService;
}

const mantleService = new FrontendMantleService();

export default mantleService;
