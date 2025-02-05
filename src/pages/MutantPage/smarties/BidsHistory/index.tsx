import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';

import Button from '$/components/common/Button';
import Text from '$/components/common/Text';
import { ROUTES } from '$/constants';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { authAddressSelector } from '$/store/selectors';
import { getPrice } from '$/utils/ducks';
import getUrl from '$/utils/getUrl';

import useBids from '../../hooks/useBids';
import useBidsData from '../../hooks/useBidsData';
import st from './BidsHistory.module.scss';

interface IProps {
    className?: string;
}

const BidsHistory: FC<IProps> = ({ className }) => {
    const { t } = useTranslation();

    const { cancelBid } = useBidsData();
    const { previousAuctionBids } = useBids();

    const userAddress = useSelector(authAddressSelector);

    const handleCancelBid = useEffectiveCallback((auctionId, bidId) => () => cancelBid(auctionId, bidId));

    return (
        <div className={className}>
            <Text as="p" size="small" className={st.title}>
                {t('duckpage.main_tab.bids_history')}
            </Text>

            {previousAuctionBids.map(({ author, amount, auctionId, bidId, eggSell, status }) => (
                <div className={st.row} key={bidId}>
                    <Link to={getUrl(ROUTES.NEW_FARM, { address: author, tab: 'all' })} className={st.link}>
                        {author}
                    </Link>

                    {getPrice(amount, eggSell)}

                    {author === userAddress && status !== 'cancelled' && status !== 'finished' && (
                        <Button
                            color="black"
                            size="small"
                            className={st.cancelBtn}
                            onClick={handleCancelBid(auctionId, bidId)}
                        >
                            {t('duckpage.cancel_btn')}
                        </Button>
                    )}
                </div>
            ))}
        </div>
    );
};

export default BidsHistory;
