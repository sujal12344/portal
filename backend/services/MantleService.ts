import CommonMantleService from '$shared/services/mantle';
import assetsService from './AssetsService';
import helperService from './HelperService';

class BackendMantleService extends CommonMantleService {
    protected helperService = helperService;

    protected assetsService = assetsService;
}

const mantleService = new BackendMantleService();

export default mantleService;
