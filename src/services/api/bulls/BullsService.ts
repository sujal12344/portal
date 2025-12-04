import { getAddress } from '$shared/domain/constants';
import { isAddress } from '$shared/domain/guards';
import CommonBullsService from '$shared/services/bulls';
import { IAnimalDetailsLocked, IAnimalDetailsV2, UserPageAnimalsParamsProps } from '$shared/types/animals';
import { urlString } from '$shared/utils';

import { API_URL, APP_URL, IMAGES_SERVICE_URL } from '$/constants';

import assetsService from '../assets';
import auctionService from '../auctions';
import bullsBreedingService from '../bulls-breeding';
import bullsFarmingService from '../bulls-farming/instance';
import bullsIncubatorService from '../bulls-incubator';
import helperService from '../helper';
import productionService from '../production';
import scanService from '../scan';
import { AxiosError } from 'axios';

class FrontendBullsService extends CommonBullsService {
    breedingService = bullsBreedingService;

    farmingService = bullsFarmingService;

    incubatorService = bullsIncubatorService;

    helperService = helperService;

    assetsService = assetsService;

    productionService = productionService;

    auctionService = auctionService;

    scanService = scanService;

    IMAGES_SERVICE_URL = IMAGES_SERVICE_URL;

    APP_URL = APP_URL;

    API_URL = API_URL;

    DAPPS_CONTRACTS = {
        farming: getAddress('BULLS_FARMING_DAPP'),
        auction: getAddress('AUCTION_DAPP'),
        rental: getAddress('RENT_DAPP_ADDRESS'),
    };

    fetchOneAnimalDetailsV2 = async (nftId: string): Promise<IAnimalDetailsV2> => {
        const [bulls] = await Promise.all([this.getOneAnimalDetailsV2(nftId, true)]);
        return bulls;
    };

    fetchUserPageBullV2 = async <T extends boolean = false>(
        address: addressId,
        params?: UserPageAnimalsParamsProps<T>,
    ): Promise<IAnimalDetailsLocked[]> => {
        if (!isAddress(address)) {
            return [];
        }
        try {
            const { page, size, unlocked = false } = params ?? {};
            const { data } = await this.helperService.http.get(
                urlString(`${API_URL}/v2/addresses/${address}/bulls/locked`),
                {
                    params: { size: size ?? 200_000, unlocked, page },
                },
            );

            const { data: result } = data;
            const allBullsFromUser: IAnimalDetailsLocked[] = result.data.map((bull: IAnimalDetailsV2) => ({
                ...bull,

                onFarming: !bull?.locks
                    ? false
                    : bull.locks?.some(
                          (lock: { assetId: string; dApp: string }) => lock.dApp === this.DAPPS_CONTRACTS.farming,
                      ),
                onSale: bull.locks?.some(
                    (lock: { assetId: string; dApp: string }) => lock.dApp === this.DAPPS_CONTRACTS.auction,
                ),
            }));

            return allBullsFromUser;
        } catch (error: unknown) {
            if (error instanceof AxiosError) {
                throw new Error(`[ERROR][FETCH USER PAGE BULLS]: ${error.message}`);
            } else {
                console.error(error);
                throw new Error('[ERROR][FETCH USER PAGE BULLS]: unknown error');
            }
        }
    };
}

export default FrontendBullsService;
