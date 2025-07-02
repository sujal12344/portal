import { useEffect, useMemo } from 'react';
import { Navigate, generatePath } from 'react-router-dom';

import { DUCK_COLORS } from '$shared/constants';

import Preloader from '$/components/common/Preloader';
import ContentWrapper from '$/components/layout/ContentWrapper';
import { ROUTES } from '$/constants';
import artefactService from '$/services/api/artefact';
import peteService from '$/services/api/pete';

import Footer from './Footer';
import SidePanel from './SidePanel';
import Tags from './components/Tags';
import DuckListModal from './components/modals/DuckListModal';
import PerchListModal from './components/modals/PerchListModal';
import useAuctionHandlers from './hooks/useAuctionHandlers';
import usePageData from './hooks/usePageData';
import usePageParams from './hooks/usePageParams';
import usePlaceBidHandlers from './hooks/usePlaceBidHandlers';
import { useTranslation } from 'react-i18next';

const ArtefactPage = (): JSX.Element => {
    const {
        searchParams: { placeBid, showStartAuction },
    } = usePageParams();

    const { setShowPlaceBidPanel } = usePlaceBidHandlers();
    const { setShowStartAuctionPanel } = useAuctionHandlers();
    const { artefact } = usePageData();
    const { t } = useTranslation('ArtefactsTypes');
    useEffect(() => {
        if (placeBid === 'true') {
            setShowPlaceBidPanel(true);
        }
        if (showStartAuction === 'true') {
            setShowStartAuctionPanel(true);
        }
    }, [placeBid, showStartAuction, setShowPlaceBidPanel, setShowStartAuctionPanel]);

    const artefactImageUrl = useMemo(
        () => (artefact?.name ? artefactService.getItemImage(artefact.name) : ''),
        [artefact?.name],
    );
    const peteId = artefact?.assetId || '';
    const peteIssuer = artefact?.issuer || '';
    if (peteService.isPete(peteIssuer)) {
        return (
            <Navigate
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
                    <Preloader topText="" isFullSize subText="common.loading_data" textClass="mt-4" svgClass="mt-5" />
                </ContentWrapper>
            </div>
        );
    }

    const { name } = artefact;

    const itemTitleKey = `${name?.replaceAll('-', '_')?.toLowerCase()}.title`;

    return (
        <div className="duck-page night-theme">
            <ContentWrapper>
                <div className="duck-page__row">
                    <div className="duck-page__card-col">
                        <div className="duck-page__image-wrapper">
                            <img
                                className="duck-page__image"
                                style={{ backgroundColor: `#${DUCK_COLORS.U}` }}
                                src={artefactImageUrl}
                                alt={t(itemTitleKey)}
                                width="460px"
                            />
                            <Tags />
                        </div>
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
