import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import { CANINE_COLORS } from '$shared/constants';

import { getDockingUrl } from '$/utils/cards';
import Title from '$/components/common/Title';

import { Card } from '../Card';
import st from '../Artefact/Artefact.module.scss';

interface IProps {
    hideFooter?: boolean;
    color: string;
    onClick?: () => void;
    num?: number;
    animalType: string;
}

const EmptyDocking: FC<IProps> = ({ hideFooter, color, onClick, num, animalType }) => {
    const { t } = useTranslation();

    return (
        <Card
            background={`#${CANINE_COLORS[color]}`}
            cover={<img src={getDockingUrl(color)} alt={t(`docking.select_${animalType}_alt`)} />}
            footer={{ hidden: hideFooter, text: t(`docking.select_${animalType}`) }}
            onClick={onClick}
        >
            <Title as="h3" size="h2" className={st.titleContainer}>
                {t('docking.docking')}
                {num !== undefined && num > 1 && <p className={st.number}>{num}x</p>}
            </Title>

            <p className={st.text}>{t('docking.put_canine')}</p>
        </Card>
    );
};

export default EmptyDocking;
