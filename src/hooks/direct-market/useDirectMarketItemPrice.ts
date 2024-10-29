import type { Assets } from '$shared/constants';
import { ASSETS_BIMAP, getAssetID } from '$shared/domain/constants';
import type { ArtefactType } from '$shared/types';
import { int } from '$shared/utils';

import useDirectMarketItems from './useDirectMarketItems';

const EGG_ASSET_ID = getAssetID('EGG');

const useDirectMarketItemPrice = (
    itemType: ArtefactType,
): { price: integer; assetId: assetId; assetName: keyof Assets; growPercentage: number } => {
    const { data, isLoading } = useDirectMarketItems();

    const {
        basePrice = int(0),
        lastPrice,
        growPercentage = 0,
        soldQuantity,
        priceAsset: assetId = EGG_ASSET_ID,
    } = data?.get(itemType) ?? {};
    const assetName = ASSETS_BIMAP.getByValue(assetId) ?? 'EGG';

    if (isLoading) {
        return { price: int(0), assetId, assetName, growPercentage };
    }

    if (!soldQuantity || !growPercentage) {
        return { price: basePrice, assetId, assetName, growPercentage };
    }

    return {
        price: int((lastPrice || basePrice) + basePrice * (growPercentage / 100)),
        assetId,
        assetName,
        growPercentage,
    };
};

export default useDirectMarketItemPrice;
