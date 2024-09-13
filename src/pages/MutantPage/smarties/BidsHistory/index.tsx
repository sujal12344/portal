import { FC } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import getUrl from '$/utils/getUrl';
import { authAddressSelector } from '$/store/selectors';
import { getPrice } from '$/utils/ducks';
import { ROUTES } from '$/constants';
import Text from '$/components/common/Text';
import Button from '$/components/common/Button';

import st from './BidsHistory.module.scss';
import useBids from '../../hooks/useBids';
import useBidsData from '../../hooks/useBidsData';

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
                    <Link to={getUrl(ROUTES.FARM, { address: author })} className={st.link}>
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
