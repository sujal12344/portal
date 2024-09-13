import { FC } from 'react';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { authAddressSelector } from '$/store/selectors';
import { getPrice } from '$/utils/ducks';
import Title from '$/components/common/Title';
import Button from '$/components/common/Button';

import ContentBlock from '../../components/ContentBlock';
import { useBidsData } from '../../hooks';
import st from './Bids.module.scss';

const Bids: FC = () => {
    const { t } = useTranslation();

    const { bids = [], cancelBid } = useBidsData();

    const userAddress = useSelector(authAddressSelector);

    const handleCancelBid = useEffectiveCallback((auctionId, bidId) => () => cancelBid(auctionId, bidId));

    if (!bids.length) {
        return null;
    }

    return (
        <ContentBlock>
            <Title as="p" size="h3" className={st.title}>
                {t('duckpage.main_tab.on_sale.bids.title')}
            </Title>

            {bids.map(({ author, auctionId, amount, bidId, eggSell, status }) => (
                <div key={bidId} className={st.row}>
                    <span className={st.author}>{`${author.slice(0, 7)}...${author.slice(-6)}`}</span>
                    <span>{getPrice(amount, eggSell)}</span>

                    {author === userAddress && status !== 'finished' && (
                        <Button
                            color="yellow"
                            size="small"
                            className={st.cancelBtn}
                            onClick={handleCancelBid(auctionId, bidId)}
                        >
                            {t('duckpage.cancel_btn')}
                        </Button>
                    )}
                </div>
            ))}
        </ContentBlock>
    );
};

export default Bids;
