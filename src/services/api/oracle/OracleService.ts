import CommonOracleService from '$shared/services/oracle';

import helperService from '../helper';

class FrontendOracleService extends CommonOracleService {
    helperService = helperService;
}

export default FrontendOracleService;
