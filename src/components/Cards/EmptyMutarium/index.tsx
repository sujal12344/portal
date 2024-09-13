import React, { FC } from 'react';
import { useTranslation } from 'react-i18next';

import { MUTANT_COLORS } from '$shared/constants/mutants';

import { getMutariumUrl } from '$/utils/cards';
import Title from '$/components/common/Title';

import { Card } from '../Card';
import st from './EmptyMutarium.module.scss';

interface IProps {
    hideFooter?: boolean;
    color: string;
    onClick?: () => void;
    num?: number;
}

const EmptyMutarium: FC<IProps> = ({ hideFooter, color, onClick, num }) => {
    const { t } = useTranslation();
    return (
        <Card
            background={`#${MUTANT_COLORS[color]}`}
            cover={<img src={getMutariumUrl(color)} alt={t('mutarium.select_mutant_alt')} />}
            footer={{ hidden: hideFooter, text: t('mutarium.select_mutant') }}
            onClick={onClick}
            isMutant
        >
            <Title as="h3" size="h2" className={st.titleContainer}>
                {t('mutarium.mutarium')}
                {num !== undefined && num > 1 && <p className={st.number}>{num}x</p>}
            </Title>

            <p className={st.text}>{t('mutarium.put_mutant')}</p>
        </Card>
    );
};

export default EmptyMutarium;
