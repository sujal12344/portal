import { useEffect } from 'react';

import ContentWrapper from '$/components/layout/ContentWrapper';
import Preloader from '$/components/common/Preloader';
import peteService from '$/services/api/pete';

import useAuctionHandlers from './hooks/useAuctionHandlers';
import usePageData from './hooks/usePageData';
import usePageParams from './hooks/usePageParams';
import usePlaceBidHandlers from './hooks/usePlaceBidHandlers';
import Tags from './components/Tags';
import SidePanel from './SidePanel';
import Footer from './Footer';

const PetePage = (): JSX.Element => {
    const {
        searchParams: { placeBid, showStartAuction },
    } = usePageParams();

    const { setShowPlaceBidPanel } = usePlaceBidHandlers();
    const { setShowStartAuctionPanel } = useAuctionHandlers();
    const { pete } = usePageData();
    useEffect(() => {
        if (placeBid === 'true') {
            setShowPlaceBidPanel(true);
        }
        if (showStartAuction === 'true') {
            setShowStartAuctionPanel(true);
        }
    }, [placeBid, showStartAuction, setShowPlaceBidPanel, setShowStartAuctionPanel]);

    const peteImageUrl = peteService.getPeteImage();

    if (!pete) {
        return (
            <div className="duck-page night-theme">
                <ContentWrapper>
                    <Preloader topText="" isFullSize subText="duckpage.loading_data" textClass="mt-4" svgClass="mt-5" />
                </ContentWrapper>
            </div>
        );
    }

    const { name } = pete;

    return (
        <div className="duck-page night-theme">
            <ContentWrapper>
                <div className="duck-page__row">
                    <div className="duck-page__card-col">
                        {name && (
                            <div className="duck-page__image-wrapper">
                                <img
                                    className="duck-page__image"
                                    style={{ backgroundColor: `#9868ff` }}
                                    src={peteImageUrl}
                                    alt={name}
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
        </div>
    );
};

export default PetePage;
