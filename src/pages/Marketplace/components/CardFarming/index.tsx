import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import Title from '$/components/common/Title';

import st from './CardFarming.module.scss';

interface IProps {
    estReward: number | undefined;
}

const CardFarming: FC<IProps> = ({ estReward }) => {
    const { t } = useTranslation();

    return (
        <p className={st.farming}>
            <span className={st.title}>{t('marketplace.card_content.farming.title')}</span>

            <Title as="span" size="h3">
                {t('marketplace.card_content.farming.value', { value: estReward })}
            </Title>
        </p>
    );
};

export default CardFarming;
