import CommonCouponsService from '$shared/services/coupons';

import helperService from './HelperService';

class BackendCouponsService extends CommonCouponsService {
    helperService = helperService;
}

const couponsService = new BackendCouponsService();

export default couponsService;
