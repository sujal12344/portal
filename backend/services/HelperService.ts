import axios from 'axios';

import CommonHelperService from '$shared/services/helper';

import { API_URL, BLOCKCHAIN_URL, CACHE_READER_URL, NODE_URL, SCAN_URL } from '../constants';

class BackendHelperService extends CommonHelperService {
    http = axios;

    API_URL = API_URL;

    BACKEND_URL = BLOCKCHAIN_URL;

    NODE_URL = NODE_URL;

    SCAN_URL = SCAN_URL;

    CACHE_READER_URL = CACHE_READER_URL;
}

const helperService = new BackendHelperService();

export default helperService;
