import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import { IDuckStrategy } from '$shared/types';

import st from './RentedItemTooltip.module.css';

const RentedItemTooltip: FC<IDuckStrategy> = () => {
    const { t } = useTranslation('MarketplaceRentalPage');

    return <div className={st.container}>{t('card_button.rented')}</div>;
};

export default RentedItemTooltip;
