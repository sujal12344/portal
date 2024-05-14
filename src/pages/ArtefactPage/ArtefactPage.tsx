import React, { useEffect, useMemo } from 'react';
import { generatePath, Redirect } from 'react-router';

import { DUCK_COLORS } from '$shared/constants';

import artefactService from '$/services/api/artefact';
import ContentWrapper from '$/components/layout/ContentWrapper';
import Preloader from '$/components/common/Preloader';
import peteService from '$/services/api/pete';
import { ROUTES } from '$/constants';

import usePageParams from './hooks/usePageParams';
import useAuctionHandlers from './hooks/useAuctionHandlers';
import usePlaceBidHandlers from './hooks/usePlaceBidHandlers';
import usePageData from './hooks/usePageData';
import Tags from './components/Tags';
import DuckListModal from './components/modals/DuckListModal';
import SidePanel from './SidePanel';
import Footer from './Footer';
import PerchListModal from './components/modals/PerchListModal';

const ArtefactPage = (): JSX.Element => {
    const {
        searchParams: { placeBid, showStartAuction },
    } = usePageParams();

    const { setShowPlaceBidPanel } = usePlaceBidHandlers();
    const { setShowStartAuctionPanel } = useAuctionHandlers();
    const { artefact } = usePageData();

    useEffect(() => {
        if (placeBid === 'true') {
            setShowPlaceBidPanel(true);
        }
        if (showStartAuction === 'true') {
            setShowStartAuctionPanel(true);
        }
    }, [placeBid, showStartAuction, setShowPlaceBidPanel, setShowStartAuctionPanel]);

    const artefactImageUrl = useMemo(
        () => (artefact?.type ? artefactService.getItemImage(artefact.type) : ''),
        [artefact?.type],
    );
    const peteId = artefact?.assetId || '';
    const peteIssuer = artefact?.issuer || '';
    if (peteService.isPete(peteIssuer)) {
        return (
            <Redirect
                to={generatePath(ROUTES.PETE, {
                    nftId: peteId,
                })}
            />
        );
    }

    if (!artefact) {
        return (
            <div className="duck-page night-theme">
                <ContentWrapper>
                    <Preloader topText="" isFullSize subText="duckpage.loading_data" textClass="mt-4" svgClass="mt-5" />
                </ContentWrapper>
            </div>
        );
    }

    const { type, title } = artefact;

    return (
        <div className="duck-page night-theme">
            <ContentWrapper>
                <div className="duck-page__row">
                    <div className="duck-page__card-col">
                        {type && (
                            <div className="duck-page__image-wrapper">
                                <img
                                    className="duck-page__image"
                                    style={{ backgroundColor: `#${DUCK_COLORS.U}` }}
                                    src={artefactImageUrl}
                                    alt={title}
                                    width="460px"
                                />
                                <Tags />
                            </div>
                        )}
                    </div>
                    <div className="duck-page__info-col">
                        <div className="duck-page__info-col-container pb-4 pr-2">
                            <SidePanel />
                        </div>
                    </div>
                    <div className="footer-panel">
                        <Footer />
                    </div>
                </div>
            </ContentWrapper>
            <DuckListModal />
            <PerchListModal />
        </div>
    );
};

export default ArtefactPage;
