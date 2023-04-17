import type { ArtefactType, DirectMarketItemData } from '$shared/types';

import useDirectMarketItems from '$/hooks/direct-market/useDirectMarketItems';

const useDirectMarketItem = (
    itemType: ArtefactType,
): { data: DirectMarketItemData | undefined; isFetching: boolean; isLoading: boolean } => {
    const { data, ...rest } = useDirectMarketItems();

    return {
        ...rest,
        data: data?.get(itemType),
    };
};

export default useDirectMarketItem;
