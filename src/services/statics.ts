import CommonStaticsService from '$shared/services/statics';

import { STATICS_URL } from '$/constants';

class StaticsService extends CommonStaticsService {
    protected STATICS_URL = STATICS_URL;
}

const staticsService = new StaticsService();

export default staticsService;
