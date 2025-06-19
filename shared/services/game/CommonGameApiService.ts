import type CommonHelperService from '../helper/CommonHelperService';

abstract class CommonGameApiService {
    abstract helperService: CommonHelperService;
    abstract API_URL: string;
}

export default CommonGameApiService;
