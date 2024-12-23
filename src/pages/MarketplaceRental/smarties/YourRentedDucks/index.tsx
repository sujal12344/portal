import { FC } from 'react';
import { Trans } from 'react-i18next';

import duckIcon from '$/assets/sprite/duck-rent.svg';
import plusIcon from '$/assets/sprite/plus.svg';
import Icon from '$/components/common/Icon';
import Text from '$/components/common/Text';
import Title from '$/components/common/Title';
import useMarketplaceMyRentedDucks from '$/hooks/marketplace-rental/useMarketplaceMyRentedDucks';
import useRentalStaticKeys from '$/hooks/marketplace-rental/useRentalStaticKeys';
import MarketplaceDuck from '$/components/Cards/DuckMarketplace/DuckMarketplace';

import st from './YourRentedDucks.module.css';

interface IProps {
    className?: string;
}

const YourRentedDucks: FC<IProps> = ({ className }) => {
    const { data: { ducks = [] } = {} } = useMarketplaceMyRentedDucks();
    const { initialRentSlotsCount } = useRentalStaticKeys();

    return (
        <div className={className}>
            <Title as="p" size="h3">
                <Trans
                    i18nKey="marketplace_rental.your_rented_ducks"
                    components={{ yellow: <Text color="yellow" /> }}
                />
            </Title>

            <div className={st.grid}>
                {ducks.map((duck) => (
                    <div key={duck.assetId} className={st.gridItem}>
                        <MarketplaceDuck params={duck} />
                    </div>
                ))}
                {ducks.length < initialRentSlotsCount &&
                    Array(initialRentSlotsCount)
                        .fill('')
                        .slice(0, initialRentSlotsCount - ducks.length)
                        .map((_, index) => (
                            // eslint-disable-next-line react/no-array-index-key
                            <div key={`available-slot-${index}`} className={st.gridItem}>
                                <Icon className={st.duckIcon} item={duckIcon} />
                            </div>
                        ))}
                <div className={st.gridItem}>
                    <Icon className={st.plusIcon} item={plusIcon} />
                </div>
            </div>
        </div>
    );
};

export default YourRentedDucks;
