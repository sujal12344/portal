import { configService } from '../../../../cache-common/ConfigService';

const Rollbar = require('rollbar');

const rollbarLoggerService = new Rollbar({
    accessToken: configService.getValue('ROLLBAR_KEY'),
    captureUncaught: true,
    captureUnhandledRejections: true,
});

export default rollbarLoggerService;
