import CommonTurtleIncubatorService from '$shared/services/turtles-incubator';

import helperService from './HelperService';

class BackendTurtlesIncubatorService extends CommonTurtleIncubatorService {
    protected helperService = helperService;
}

const turtlesIncubatorService = new BackendTurtlesIncubatorService();

export default turtlesIncubatorService;
