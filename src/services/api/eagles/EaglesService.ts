import { getAddress } from '$shared/domain/constants';
import { isAddress } from '$shared/domain/guards';
import CommonEaglesService from '$shared/services/eagles';
import { IAnimalDetailsLocked, IAnimalDetailsV2, UserPageAnimalsParamsProps } from '$shared/types/animals';
import { urlString } from '$shared/utils';

import { API_URL, APP_URL, IMAGES_SERVICE_URL } from '$/constants';

import assetsService from '../assets';
import auctionService from '../auctions';
import eaglesBreedingService from '../eagles-breeding';
import eaglesFarmingService from '../eagles-farming/instance';
import eaglesIncubatorService from '../eagles-incubator';
import helperService from '../helper';
import productionService from '../production';
import scanService from '../scan';
import { AxiosError } from 'axios';

class FrontendEaglesService extends CommonEaglesService {
    breedingService = eaglesBreedingService;

    farmingService = eaglesFarmingService;

    incubatorService = eaglesIncubatorService;

    helperService = helperService;

    assetsService = assetsService;

    productionService = productionService;

    auctionService = auctionService;

    scanService = scanService;

    IMAGES_SERVICE_URL = IMAGES_SERVICE_URL;

    APP_URL = APP_URL;

    API_URL = API_URL;

    DAPPS_CONTRACTS = {
        farming: getAddress('EAGLES_FARMING_DAPP'),
        auction: getAddress('AUCTION_DAPP'),
        rental: getAddress('RENT_DAPP_ADDRESS'),
    };

    fetchOneAnimalDetailsV2 = async (nftId: string): Promise<IAnimalDetailsV2> => {
        const [eagles] = await Promise.all([this.getOneAnimalDetailsV2(nftId, true)]);
        return eagles;
    };

    fetchUserPageEagleV2 = async <T extends boolean = false>(
        address: addressId,
        params?: UserPageAnimalsParamsProps<T>,
    ): Promise<IAnimalDetailsLocked[]> => {
        if (!isAddress(address)) {
            return [];
        }
        try {
            const { page, size, unlocked = false } = params ?? {};
            const { data } = await this.helperService.http.get(
                urlString(`${API_URL}/v2/addresses/${address}/eagles/locked`),
                {
                    params: { size: size ?? 200_000, unlocked, page },
                },
            );

            const { data: result } = data;
            const allEaglesFromUser: IAnimalDetailsLocked[] = result.data.map((eagle: IAnimalDetailsV2) => ({
                ...eagle,

                onFarming: !eagle?.locks
                    ? false
                    : eagle.locks?.some(
                          (lock: { assetId: string; dApp: string }) => lock.dApp === this.DAPPS_CONTRACTS.farming,
                      ),
                onSale: eagle.locks?.some(
                    (lock: { assetId: string; dApp: string }) => lock.dApp === this.DAPPS_CONTRACTS.auction,
                ),
            }));

            return allEaglesFromUser;
        } catch (error: unknown) {
            if (error instanceof AxiosError) {
                throw new Error(`[ERROR][FETCH USER PAGE EAGLES]: ${error.message}`);
            } else {
                console.error(error);
                throw new Error('[ERROR][FETCH USER PAGE EAGLES]: unknown error');
            }
        }
    };
}

export default FrontendEaglesService;
