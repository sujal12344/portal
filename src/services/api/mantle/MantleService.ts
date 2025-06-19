import { isAddress } from '$shared/domain/guards';
import CommonMantleService from '$shared/services/mantle';
import { IMantleDetails } from '$shared/types/games';
import { urlString } from '$shared/utils';
import { AxiosError } from 'axios';

import assetsService from '../assets';
import helperService from '../helper';

class FrontendMantleService extends CommonMantleService {
    helperService = helperService;

    assetsService = assetsService;

    fetchFreeMantlesV2 = async (address: addressId, onlyAvailable = false): Promise<IMantleDetails[]> => {
        if (!isAddress(address)) {
            return [];
        }
        try {
            const { data } = await this.helperService.http.get<any>(
                urlString(`${this.helperService.API_URL}/v2/addresses/${address}/mantles/free`),
                {
                    params: { size: 200_000 },
                },
            );
            if (onlyAvailable) {
                return data.data.filter((mantle: IMantleDetails) => !mantle.blacklisted);
            }

            return data.data;
        } catch (error: unknown) {
            if (error instanceof AxiosError) {
                throw new Error(`[ERROR][FETCH USER PAGE DUCKS]: ${error.response?.data.message}`);
            } else {
                console.error(error);
                throw new Error('[ERROR][FETCH USER PAGE DUCKS]: unknown error');
            }
        }
    };
}

export default FrontendMantleService;
