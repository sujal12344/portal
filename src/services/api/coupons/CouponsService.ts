import CommonCouponsService from '$shared/services/coupons';

import helperService from '../helper';

class FrontendCouponsService extends CommonCouponsService {
    helperService = helperService;
}

export default FrontendCouponsService;
