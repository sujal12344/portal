import { useMemo } from 'react';

import { AssetDetails, ICachedMarketplaceItem, WithAuctionDetails } from '$shared/types';

import peteService from '$/services/api/pete';

import { WithUsdAuctionData } from '../types';

type TFilteredPetes = ICachedMarketplaceItem & WithUsdAuctionData;
type TFilteredBidsPetes = AssetDetails & WithAuctionDetails & WithUsdAuctionData;

const useFilteredPetes = <T extends TFilteredPetes | TFilteredBidsPetes>(items: T[] | undefined = []): T[] =>
    useMemo(() => items.filter((item) => peteService.isPete(item.issuer)), [items]);

export default useFilteredPetes;
