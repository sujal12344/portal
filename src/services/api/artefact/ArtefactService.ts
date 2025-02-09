import { getWearableItemGroupByType, isWearable } from '$shared/domain/items';
import CommonArtefactService from '$shared/services/artefact';
import type { AssetDetails, DuckConnectionType, IArtefact } from '$shared/types';
import { isAddress } from '$shared/domain/guards';
import { urlString } from '$shared/utils';
import { IArtefactV2 } from '$shared/types/items';

import { API_URL, APP_URL, IMAGES_SERVICE_URL } from '$/constants';

import accountBoosterService from '../account-boosters';
import assetsService from '../assets';
import auctionService from '../auctions';
import { duckHouseService, megaDuckHouseService, xmasStbleService } from '../duck-houses';
import helperService from '../helper';
import wearablesService from '../wearables';
import { AxiosError } from 'axios';
import { getAddress } from '$shared/domain/constants';
import { ICachedMarketplaceItemV2 } from '$shared/types/marketplaces';

class FrontendArtefactService extends CommonArtefactService {
    APP_URL = APP_URL;

    helperService = helperService;

    auctionService = auctionService;

    accountBoosterService = accountBoosterService;

    assetsService = assetsService;

    duckHouseService = duckHouseService;

    megaDuckHouseService = megaDuckHouseService;

    xmasStbleService = xmasStbleService;

    wearablesService = wearablesService;

    IMAGES_SERVICE_URL = IMAGES_SERVICE_URL;

    STAKED_CONTRACTS = {
        // wars: getAddress('GAME_DAPP'),
        // hunt: getAddress('HUNT_DAPP'),
        xmasStble: getAddress('XMAS_STBLE_DAPP'),
        megaHouse: getAddress('MEGA_DUCK_HOUSE_DAPP'),
        duckHouse: getAddress('DUCK_HOUSE_DAPP'),
        lootBox: getAddress('LOOT_BOXES_DAPP'),
        booster: getAddress('ACCOUNT_BOOSTER_DAPP'),
    };
    AUCTION_DAPP = getAddress('AUCTION_DAPP');

    fetchCosmeticsOnAddressByGroup = async (
        addressId: addressId,
    ): Promise<Record<DuckConnectionType, AssetDetails[]>> => {
        const nfts = await helperService.getNftsOnAddress(addressId);

        return nfts.reduce(
            (res, nft) => {
                const isCosmetic = isWearable(nft);

                if (!isCosmetic) {
                    return res;
                }
                const group = getWearableItemGroupByType(nft.name);
                if (res[group] == null) {
                    return {
                        ...res,
                        [group]: [nft],
                    };
                }
                return {
                    ...res,
                    [group]: [...res[group], nft],
                };
            },
            {} as Record<DuckConnectionType, AssetDetails[]>,
        );
    };

    getArtefactTags = (artefact: IArtefact | IArtefactV2 | ICachedMarketplaceItemV2 | undefined | null): string[] => {
        const tags: string[] = [];

        if (!artefact || !('isStaked' in artefact && 'onSale' in artefact)) {
            return tags;
        }
        const { isStaked, owner, onSale } = artefact;

        if (owner === this.DAPP_ADDRESS) {
            tags.push('old_sc');
        }

        if (isStaked) {
            tags.push('is_active');
        }

        if (onSale) {
            tags.push('on_sale');
        }

        return tags;
    };

    fetchOneArtefactDetails = async (nftId: assetId) => {
        try {
            const { data } = await this.helperService.http.get<{ entity: IArtefactV2; error: unknown }>(
                urlString(`${API_URL}/v2/items/${nftId}`),
                {},
            );

            const item = data.entity;
            return {
                ...item,
                onSale: item.lockedIn === this.AUCTION_DAPP,
                isStaked: !!item.lockedIn && item.lockedIn !== this.AUCTION_DAPP,
            };
        } catch (error: unknown) {
            if (error instanceof AxiosError) {
                throw new Error(`[ERROR][FETCH ONE ARTEFACT DETAILS]: ${error.message}`);
            } else {
                console.error(error);
                throw new Error('[ERROR][FETCH ONE ARTEFACT DETAILS]: unknown error');
            }
        }
    };

    fetchUserArtefacts = async (userAddress: string, onlyAvailable = false): Promise<IArtefactV2[]> => {
        if (!isAddress(userAddress)) {
            return [];
        }

        try {
            const { data } = await this.helperService.http.get<{ data: IArtefactV2[]; error: unknown }>(
                urlString(`${API_URL}/v2/addresses/${userAddress}/artefacts`),
                {
                    params: { size: 200_000, onlyAvailable },
                },
            );

            const { data: result } = data;

            return result.map((item) => ({
                ...item,
                onSale: item.lockedIn === this.AUCTION_DAPP,
                isStaked: !!item.lockedIn && item.lockedIn !== this.AUCTION_DAPP,
            }));
        } catch (error: unknown) {
            if (error instanceof AxiosError) {
                throw new Error(`[ERROR][FETCH USER ARTEFACTS]: ${error.message}`);
            } else {
                console.error(error);
                throw new Error('[ERROR][FETCH USER ARTEFACTS]: unknown error');
            }
        }
    };
}

export default FrontendArtefactService;
