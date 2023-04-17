import { SwapClient } from '@keeper-wallet/swap-client';

import CommonExchangersService from '$shared/services/exchangers';

class ExchangersService extends CommonExchangersService {
    protected ExchangeSubscriberConstructor = SwapClient;
}

const exchangersService = new ExchangersService();

export default exchangersService;
