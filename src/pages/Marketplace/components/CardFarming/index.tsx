import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import Title from '$/components/common/Title';

import st from './CardFarming.module.scss';

interface IProps {
    estReward: number | undefined;
}

const CardFarming: FC<IProps> = ({ estReward }) => {
    const { t } = useTranslation('MarketplacePage');

    return (
        <p className={st.farming}>
            <span className={st.title}>{t('card_content.farming.title')}</span>

            <Title as="span" size="h3">
                {t('card_content.farming.value', { value: estReward })}
            </Title>
        </p>
    );
};

export default CardFarming;
