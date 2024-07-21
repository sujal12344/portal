import { getAddress } from '$shared/domain/constants';

import FrontendDuckHouseService from './DuckHouseService';

export const duckHouseService = new FrontendDuckHouseService(getAddress('DUCK_HOUSE_DAPP'), 'ART-HOUSE');
export const megaDuckHouseService = new FrontendDuckHouseService(getAddress('MEGA_DUCK_HOUSE_DAPP'), 'ART-BIGHOUSE');
export const xmasStbleService = new FrontendDuckHouseService(getAddress('XMAS_STBLE_DAPP'), 'ART-XMAS_STBLE');
