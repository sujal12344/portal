import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useParams } from 'react-router-dom';

import { AnimalType } from '$shared/types/animals';

import Button from '$/components/common/Button';
import Title from '$/components/common/Title';
import ROUTES from '$/constants/routes';
import useFetchAuctionData from '$/hooks/animals/useFetchAnimalOnRental';
import useAuth from '$/hooks/useAuth';
import getUrl from '$/utils/getUrl';

import ContentBlock from '../../components/ContentBlock';
import Statistics from '../../components/Statistics';
import { useBids } from '../../hooks';
import Bids from '../Bids';
import st from './OnSale.module.scss';
import { getStatistics } from './config';
import { useOnSaleHandlers } from './hooks';
import { SetterOrUpdater } from 'recoil';
import { EAnimalTabs } from '$/types/animal';

const OnSale: FC<{ owner: string; setTs: SetterOrUpdater<number | undefined> }> = ({ owner, setTs }) => {
    const { nftId } = useParams<{ nftId: string }>();
    const { userAddress } = useAuth();
    const { t } = useTranslation();

    const { pathname } = useLocation();
    const animalType = pathname.split('/')[1].toUpperCase() as AnimalType;
    const { data: auctionData } = useFetchAuctionData(nftId as string);
    const { isBids, bidsCount, highestBidValue } = useBids();
    const { handleRemove, handleAcceptHighestBid, handleInstantBuy } = useOnSaleHandlers(setTs);
    const isOwnedByCurrentAddress = userAddress === owner;
    const description = auctionData?.auctionDescription;

    return (
        <div className={st.content}>
            <Title as="h3" size="h3" className={st.title}>
                {t('duckpage.main_tab.on_sale.title')}
            </Title>

            <ContentBlock>
                <Statistics
                    items={getStatistics({ isOwnedByCurrentAddress, bidsCount, highestBidValue, data: auctionData, t })}
                />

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
                        href={getUrl(ROUTES[animalType], { nftId, tab: EAnimalTabs.MAKE_A_BID })}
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
