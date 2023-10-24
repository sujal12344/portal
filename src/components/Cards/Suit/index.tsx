import React, { FC } from 'react';
import { useTranslation } from 'react-i18next';

import { DUCK_COLORS } from '$shared/constants';

import Title from '$/components/common/Title';

import { Card } from '../Card';
import st from '../Artefact/Artefact.module.scss';

interface IProps {
    hideFooter?: boolean;
    onClick?: () => void;
    num?: number;
}

const Suit: FC<IProps> = ({ hideFooter, onClick, num }) => {
    const { t } = useTranslation();

    return (
        <Card
            background={`#${DUCK_COLORS.U}`}
            cover={<img src="/ducks/suit.svg" alt={t('suit.select_duck_alt')} />}
            footer={{ hidden: hideFooter, text: t('suit.select_duck') }}
            onClick={onClick}
        >
            <Title as="h3" size="h2" className={st.titleContainer}>
                {t('suit.suit')}
                {num !== undefined && num > 1 && <p className={st.number}>{num}x</p>}
            </Title>

            <p className={st.text}>{t('suit.put_duck')}</p>
        </Card>
    );
};

export default Suit;
