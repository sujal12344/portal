import React from 'react';
import { useRecoilValue } from 'recoil';

import usePageData from './hooks/usePageData';
import { isPlaceBidPanelOpenedAtom } from './state/view-states';
import useAuctionHandlers from './hooks/useAuctionHandlers';
import useItemOwnership from './hooks/useItemOwnership';
import CloseBidPanelButton from './components/buttons/CloseBidPanelButton';
import MakeBidButton from './components/buttons/MakeBidButton';
import CloseAuctionPanelButton from './components/buttons/CloseAuctionPanelButton';
import StartAuctionButton from './components/buttons/StartAuctionButton';
import HighestBid from './components/HighestBid';
import AcceptHighestBidButton from './components/buttons/AcceptHighestBidButton';
import OpenBidPanelButton from './components/buttons/OpenBidPanelButton';
import OpenAuctionPanelButton from './components/buttons/OpenAuctionPanelButton';
import StakeNftButton from './components/buttons/StakeNftButton';
import UnstakeNftButton from './components/buttons/UnstakeNftButton';

const Footer = (): JSX.Element | null => {
    const { pete: item } = usePageData();
    const showPlaceBidPanel = useRecoilValue(isPlaceBidPanelOpenedAtom);
    const { showStartAuctionPanel } = useAuctionHandlers();
    const { isOwnedByCurrentAddress } = useItemOwnership();
    if (!item) {
        return null;
    }
    const { onSale, isStaked } = item;

    if (showPlaceBidPanel) {
        return (
            <div className="price-card">
                <CloseBidPanelButton />
                <MakeBidButton />
            </div>
        );
    }

    if (showStartAuctionPanel) {
        return (
            <div className="price-card">
                <CloseAuctionPanelButton />
                <StartAuctionButton />
            </div>
        );
    }

    if (onSale && isOwnedByCurrentAddress) {
        return (
            <div className="price-card">
                <HighestBid />
                <AcceptHighestBidButton />
            </div>
        );
    }

    if (onSale && !isOwnedByCurrentAddress) {
        return (
            <div className="price-card">
                <HighestBid />
                <OpenBidPanelButton />
            </div>
        );
    }

    if (isOwnedByCurrentAddress) {
        return (
            <div className="price-card">
                {!isStaked ? <OpenAuctionPanelButton /> : null}
                {!isStaked ? <StakeNftButton /> : <UnstakeNftButton />}
            </div>
        );
    }

    return null;
};

export default Footer;
