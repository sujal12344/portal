import React, { useEffect, useState } from 'react';
import './Maikel.scss';
import '../SuperRare.scss';
import { useTranslation } from 'react-i18next';
import { generatePath } from 'react-router';
import { useHistory } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';

import { ROUTES } from '$/constants';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { useWavesPrice } from '$/hooks/balances';
import useAppConfig from '$/hooks/useAppConfig';
import useBidsForAsset from '$/hooks/auctions/useBidsForAsset';

import MaikelDescription from './MaikelDescription';
import MaikelCard from './MaikelCard';
import MaikelSteps from './MaikelSteps';
import MaikelFaq from './MaikelFaq';
import MaikelHatching from './MaikelHatching';
import { checkIsAuctionActive } from '../utils';

const Maikel = (): JSX.Element => {
    const { t } = useTranslation();
    const history = useHistory();
    const ASSET_ID = useAppConfig('SUPER_RARE', 'MAIKEL', 'ASSET_ID');
    const AUCTION_ID = useAppConfig('SUPER_RARE', 'MAIKEL', 'AUCTION_ID');
    const { data: wavesPrice = 0 } = useWavesPrice();
    const { data: bids = [] } = useBidsForAsset(ASSET_ID);

    const [isAuctionActive, setAuctionActivityState] = useState<boolean | null>(null);

    const startPlaceBid = useEffectiveCallback(async () => {
        history.push(generatePath(ROUTES.DUCK, { nftId: ASSET_ID, tab: 'make-a-bid' }));
    });

    const buyOut = useEffectiveCallback(async () => {
        history.push(generatePath(ROUTES.DUCK, { nftId: ASSET_ID, tab: 'make-a-bid' }));
    });

    useEffect(() => {
        if (AUCTION_ID != null) {
            checkIsAuctionActive(AUCTION_ID).then(setAuctionActivityState);
        }
    }, [AUCTION_ID]);

    return (
        <>
            <div
                className="jackpot-intro content-wrapper"
                style={{ backgroundImage: `url("/img/spencerx/light-bg.svg")` }}
            >
                <div
                    className="jackpot-intro__background__block"
                    style={{ backgroundImage: `url("/img/spencerx/bg-1920-bg.svg")` }}
                >
                    <div className="container jackpot-header">
                        <a target="_blank" href="https://wavesducks.com/" rel="noreferrer">
                            <img alt="Waves Ducks" src="/img/spencerx/wavesducks-logo.svg" />
                        </a>
                        <button
                            type="button"
                            className="btn jackpot-card__info--button button-small jackpot-card__info--button-red"
                            onClick={startPlaceBid}
                        >
                            {t('super_rare.place_bid')}
                        </button>
                    </div>
                    <div className="jackpot-intro__background-title">{t('super_rare.maikel.banner_title')}</div>
                    <div className="jackpot-intro__background-desc">{t('super_rare.maikel.banner_subtitle_1')}</div>
                    <img className="jackpot-intro__background-divider" alt="divider" src="/img/spencerx/divider.svg" />
                    <div className="jackpot-intro__background-desc">{t('super_rare.maikel.banner_subtitle_2')}</div>
                </div>

                <MaikelDescription />

                <MaikelCard
                    t={t}
                    buyOut={buyOut}
                    bids={bids}
                    wavesPrice={wavesPrice}
                    placeBid={startPlaceBid}
                    isAuctionActive={isAuctionActive}
                />
                <MaikelSteps question={t('super_rare.maikel.steps_question')} />
            </div>

            <MaikelHatching />
            <MaikelFaq
                source="/img/spencerx/faq-image.svg"
                quoteTitle={t('super_rare.maikel.quoteTitle')}
                quoteContent={t('super_rare.maikel.quoteContent')}
                quoteName={t('super_rare.maikel.quoteName')}
                quoteText={t('super_rare.maikel.quoteText')}
                dividerSource="/img/spencerx/divider.svg"
            />
            <ToastContainer />
        </>
    );
};

export default Maikel;
