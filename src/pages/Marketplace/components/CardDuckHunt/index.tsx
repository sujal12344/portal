import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import Title from '$/components/common/Title';

import st from './CardDuckHunt.module.scss';

interface IProps {
    eggsPerDay: number | undefined;
}

const CardDuckHunt: FC<IProps> = ({ eggsPerDay }) => {
    const { t } = useTranslation();

    return (
        <p className={st.duckHunt}>
            <span className={st.title}>
                <span className={st.titleText}>{t('marketplace.card_content.duckhunt.per_day')}</span>
            </span>

            <Title as="span" size="h3">
                {eggsPerDay}
            </Title>
        </p>
    );
};

export default CardDuckHunt;
