import type { AssetDetails, DuckConnectionType, IArtefact } from '$shared/types';
import { getWearableItemGroupByType, isWearable } from '$shared/domain/items';
import CommonArtefactService from '$shared/services/artefact';

import { APP_URL } from '$/constants';

import helperService from '../helper';
import auctionService from '../auctions';
import accountBoosterService from '../account-boosters';
import assetsService from '../assets';
import wearablesService from '../wearables';
import {
    duckHouseService,
    legacyDuckHouseService,
    legacyMegaDuckHouseService,
    megaDuckHouseService,
    xmasStbleService,
} from '../duck-houses';

class FrontendArtefactService extends CommonArtefactService {
    APP_URL = APP_URL;

    helperService = helperService;

    auctionService = auctionService;

    accountBoosterService = accountBoosterService;

    assetsService = assetsService;

    duckHouseService = duckHouseService;

    megaDuckHouseService = megaDuckHouseService;

    legacyDuckHouseService = legacyDuckHouseService;

    legacyMegaDuckHouseService = legacyMegaDuckHouseService;

    xmasStbleService = xmasStbleService;

    wearablesService = wearablesService;

    fetchCosmeticsOnAddressByGroup = async (
        addressId: addressId,
    ): Promise<Record<DuckConnectionType, AssetDetails[]>> => {
        const nfts = await helperService.getNftsOnAddress(addressId);

        return nfts.reduce((res, nft) => {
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
        }, {} as Record<DuckConnectionType, AssetDetails[]>);
    };

    getArtefactTags = (artefact: IArtefact | undefined | null): string[] => {
        const tags: string[] = [];

        if (!artefact) {
            return tags;
        }
        const { isStaked, owner, onSale, isLegacyStaked } = artefact;

        if (owner === this.DAPP_ADDRESS) {
            tags.push('old_sc');
        }

        if (isStaked) {
            tags.push('is_active');
        }

        if (onSale) {
            tags.push('on_sale');
        }
        if (isLegacyStaked) {
            tags.push('old_sc');
        }

        return tags;
    };
}

export default FrontendArtefactService;
