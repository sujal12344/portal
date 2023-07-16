import CommonTurtlesIncubatorService from '$shared/services/turtles-incubator';

import helperService from '../helper';

class FrontendIncubatorService extends CommonTurtlesIncubatorService {
    helperService = helperService;
}

export default FrontendIncubatorService;
