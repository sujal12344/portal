import CommonMutantsService from '$shared/services/mutants/CommonMutantsService';
import { IMutantDetails } from '$shared/types';
import { isAddress } from '$shared/domain/guards';
import { urlString } from '$shared/utils';

import { API_URL, APP_URL, IMAGES_SERVICE_URL } from '$/constants/urls';

import assetsService from '../assets';
import helperService from '../helper';
import mutantsBreeding from '../mutants-breeding';
import auctionService from '../auctions';
import mutantsFarmingService from '../mutants-farming';
import scanService from '../scan';

class FrontendMutantService extends CommonMutantsService {
    helperService = helperService;

    mutantsBreedingService = mutantsBreeding;

    mutantsFarmingService = mutantsFarmingService;

    auctionService = auctionService;

    assetsService = assetsService;

    scanService = scanService;

    IMAGES_SERVICE_URL = IMAGES_SERVICE_URL;

    APP_URL = APP_URL;

    API_URL = API_URL;

    fetchUserPageMutants = async (address: string): Promise<IMutantDetails[]> => {
        if (!isAddress(address)) {
            return [];
        }

        const { data } = await this.helperService.http.get<IMutantDetails[]>(
            urlString(`${API_URL}/v2/mutants/address/${address}`, {
                withStakedOn: ['none', 'farming', 'auction'],
                with: ['breedStatus', 'farmingStats', 'achievements'],
            }),
        );

        return data;
    };
}

export default FrontendMutantService;
