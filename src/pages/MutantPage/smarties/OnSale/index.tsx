import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';

import Button from '$/components/common/Button';
import Title from '$/components/common/Title';
import useMutantDetails from '$/hooks/mutant/useMutantDetailsV2';
import useAuctionData from '$/hooks/animals/useAuctionData';

import Bids from '../../components/Bids';
import ContentBlock from '../../components/ContentBlock';
import Statistics from '../../components/Statistics';
import useBids from '../../hooks/useBids';
import useOwnedByCurrentAddress from '../../hooks/useOwnedByCurrentAddress';
import st from './OnSale.module.scss';
import { getStatistics } from './config';
import { useOnSaleHandlers } from './hooks';

const OnSale: FC = () => {
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation();

    const { data: mutantData } = useMutantDetails(nftId || '');
    const { data: auctionDetails } = useAuctionData(nftId || '');
    const { isBids, bidsCount, highestBidValue } = useBids();
    const { handleRemove, handleAcceptHighestBid, handleInstantBuy } = useOnSaleHandlers();

    const isOwnedByCurrentAddress = useOwnedByCurrentAddress();

    if (!mutantData || !auctionDetails) {
        return null;
    }

    return (
        <div className={st.content}>
            <Title as="h3" size="h3" className={st.title}>
                {t('duckpage.main_tab.on_sale.title')}
            </Title>

            <ContentBlock>
                <Statistics
                    items={getStatistics({
                        isOwnedByCurrentAddress,
                        bidsCount,
                        highestBidValue,
                        data: auctionDetails,
                        t,
                    })}
                />

                {mutantData.name && <p className={st.description}>{mutantData.name}</p>}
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

                    <Button fluid className={st.btn} size="big" onClick={handleInstantBuy}>
                        {t('duckpage.main_tab.on_sale.buy_now_btn')}
                    </Button>
                </>
            )}
        </div>
    );
};

export default OnSale;
