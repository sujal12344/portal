import { FC } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { useDuckDetails } from '$/hooks/duck';
import getUrl from '$/utils/getUrl';
import ROUTES from '$/constants/routes';
import { EDuckTabs } from '$/types/duck';
import Title from '$/components/common/Title';
import Button from '$/components/common/Button';
import { useTurtleDetails } from '$/hooks/turtle';
import { ETurtleTabs } from '$/types/turtle';

import Bids from '../Bids';
import Statistics from '../../components/Statistics';
import ContentBlock from '../../components/ContentBlock';
import { useBids, useOwnedByCurrentAddress } from '../../hooks';
import { useOnSaleHandlers } from './hooks';
import { getStatistics } from './config';
import st from './OnSale.module.scss';

const OnSale: FC = () => {
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation();

    const { pathname } = useLocation();

    const isDuck = pathname.includes('duck');

    const { data: duckData, data: { description: duckDescription } = {} } = useDuckDetails(isDuck ? nftId : '');
    const { data: turtleData, data: { description: turtleDescription } = {} } = useTurtleDetails(isDuck ? '' : nftId);

    const data = isDuck ? duckData : turtleData;
    const description = isDuck ? duckDescription : turtleDescription;

    const { isBids, bidsCount, highestBidValue } = useBids();
    const { handleRemove, handleAcceptHighestBid, handleInstantBuy } = useOnSaleHandlers();

    const isOwnedByCurrentAddress = useOwnedByCurrentAddress(isDuck);

    if (!data) {
        return null;
    }

    return (
        <div className={st.content}>
            <Title as="h3" size="h3" className={st.title}>
                {t('duckpage.main_tab.on_sale.title')}
            </Title>

            <ContentBlock>
                <Statistics items={getStatistics({ isOwnedByCurrentAddress, bidsCount, highestBidValue, data, t })} />

                {description && <p className={st.description}>{description}</p>}
            </ContentBlock>

            {isOwnedByCurrentAddress && (
                <>
                    {isBids && (
                        <Button fluid className={st.btn} size="big" onClick={handleAcceptHighestBid}>
                            {t('duckpage.main_tab.on_sale.accept_bid_btn')}
                        </Button>
                    )}

                    <Button
                        fluid
                        className={st.btn}
                        size="big"
                        color={isBids ? 'darkGray' : 'default'}
                        onClick={handleRemove}
                    >
                        {t('duckpage.main_tab.on_sale.remove_btn')}
                    </Button>
                </>
            )}

            {!isOwnedByCurrentAddress && (
                <>
                    <Bids />

                    <Button
                        fluid
                        className={st.btn}
                        size="big"
                        href={
                            isDuck
                                ? getUrl(ROUTES.DUCK, { nftId, tab: EDuckTabs.MAKE_A_BID })
                                : getUrl(ROUTES.TURTLE, { nftId, tab: ETurtleTabs.MAKE_A_BID })
                        }
                    >
                        {t('duckpage.main_tab.on_sale.make_a_bid_btn')}
                    </Button>

                    <Button fluid className={st.btn} size="big" onClick={handleInstantBuy}>
                        {t('duckpage.main_tab.on_sale.buy_now_btn')}
                    </Button>
                </>
            )}
        </div>
    );
};

export default OnSale;
