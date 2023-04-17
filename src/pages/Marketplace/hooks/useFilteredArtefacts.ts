import { useMemo } from 'react';
import { useRecoilState } from 'recoil';

import { AssetDetails, ICachedMarketplaceItem, WithAuctionDetails } from '$shared/types';

import filtersAtom from '../state/filters';
import { WithUsdAuctionData } from '../types';

type TFilteredArtefacts = ICachedMarketplaceItem & WithUsdAuctionData;
type TFilteredBidsArtefacts = AssetDetails & WithAuctionDetails & WithUsdAuctionData;

const useFilteredArtefacts = <T extends TFilteredArtefacts | TFilteredBidsArtefacts>(
    items: T[] | undefined = [],
): T[] => {
    const [{ artefactTypes }] = useRecoilState(filtersAtom);

    return useMemo(() => items.filter(({ name }) => artefactTypes.includes(name)), [artefactTypes, items]);
};

export default useFilteredArtefacts;
