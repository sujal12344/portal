import React from 'react';
import { useRecoilValue } from 'recoil';
import { Trans } from 'react-i18next';

import { isPlaceBidPanelOpenedAtom } from './state/view-states';
import CancelAuctionButton from './components/buttons/CancelAuctionButton';
import BuyoutPrice from './components/BuyoutPrice';
import InstantBuyButton from './components/buttons/InstantBuyButton';
import CurrentAuction from './components/CurrentAuction';
import PreviousAuctions from './components/PreviousAuctions';
import DucksInHouse from './components/DucksInHouse';
import useAuctionHandlers from './hooks/useAuctionHandlers';
import usePageData from './hooks/usePageData';
import useItemOwnership from './hooks/useItemOwnership';
import AuctionPanel from './AuctionPanel';
import PlaceBidPanel from './PlaceBidPanel';

const SidePanel = (): JSX.Element | null => {
    const { artefact: item } = usePageData();
    const { showStartAuctionPanel } = useAuctionHandlers();
    const showPlaceBidPanel = useRecoilValue(isPlaceBidPanelOpenedAtom);
    const { isOwnedByCurrentAddress } = useItemOwnership();

    if (!item) {
        return null;
    }

    if (showStartAuctionPanel) {
        return <AuctionPanel />;
    }

    if (showPlaceBidPanel) {
        return <PlaceBidPanel />;
    }

    const { assetId, title, onSale, auctionDescription, description } = item;
    const getHyperLink = () => {
        const itemName = item.name.toLocaleLowerCase();
        const nameSplited = itemName.split('-');
        return `https://waves-ducks-1.gitbook.io/guides/items-pets-artifacts-and-how-to-customize-your-duck#${
            nameSplited[nameSplited.length - 1]
        }`;
    };
    return (
        <>
            <div className="main-info main-info-double-footer">
                <div className="main-info__header">
                    <h2 className="main-info__title">
                        <Trans i18nKey={title} />
                    </h2>

                    <div className="main-info__header-buttons">
                        {onSale && isOwnedByCurrentAddress && <CancelAuctionButton />}
                    </div>
                </div>

                <div className="main-info__address">{assetId}</div>

                <div className="main-info__description">
                    <Trans i18nKey={description} />
                    <br />
                    <a href={getHyperLink()} target="_blank" rel="noreferrer">
                        Guide description
                    </a>
                </div>

                {auctionDescription && <div className="main-info__description">{auctionDescription}</div>}

                {onSale && !isOwnedByCurrentAddress && (
                    <div className="main-info__prices">
                        <div className="price-card price-card--substrate">
                            <BuyoutPrice />
                            <InstantBuyButton />
                        </div>
                    </div>
                )}

                <DucksInHouse item={item} />
            </div>

            <div className="bids">
                {onSale && <CurrentAuction />}
                <PreviousAuctions />
            </div>
        </>
    );
};

export default SidePanel;
