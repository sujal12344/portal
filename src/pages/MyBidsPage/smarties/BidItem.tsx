import React, { useMemo } from 'react';

import type {
    AssetDetails,
    WithAchievements,
    WithAuctionDetails,
    WithFertility,
    WithRarityParams,
} from '$shared/types';

import { AbstractArtefact, Duck } from '$/components/Cards';
import artefactService from '$/services/api/artefact';
import useAuth from '$/hooks/useAuth';

import BidItemButton from './BidItemButton';

interface Props {
    item: AssetDetails & WithFertility & WithRarityParams & WithAchievements & WithAuctionDetails;
}

const BidItem = ({ item }: Props): JSX.Element => {
    const { userAddress } = useAuth();
    const { assetId, auction } = item;
    const isArtefact = artefactService.isArtefact(item);

    const artefact = useMemo(
        () =>
            isArtefact
                ? artefactService.formatArtefactData({
                      assetDetails: item,
                      auctionDetails: item.auction,
                      owner: userAddress,
                  })
                : null,
        [item, isArtefact, userAddress],
    );

    if (isArtefact) {
        return (
            <AbstractArtefact isAuth key={assetId} artefact={artefact} footerEl={<BidItemButton auction={auction} />} />
        );
    }

    return <Duck isAuth key={assetId} params={item} footerEl={<BidItemButton auction={auction} />} />;
};

export default BidItem;
