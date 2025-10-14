import cn from 'classnames';
import React from 'react';
import { useTranslation } from 'react-i18next';

import { DUCK_COLORS } from '$shared/constants';
import Title from '$/components/common/Title';
import TooltipItem from '$/components/old-pages/Portfolio/TooltipItem';
import { Card } from '$/components/Cards/Card';

import st from '$/components/Cards/Artefact/Artefact.module.scss';

interface MantleSelectorCardProps {
    mantle: {
        assetId: string;
        level: number;
        type: string;
        excluded: boolean;
    };
    onSelect: (mantleId: string) => void;
}

const MantleSelectorCard: React.FC<MantleSelectorCardProps> = ({ mantle, onSelect }) => {
    const { t } = useTranslation(['PortfolioPage', 'translations'], { nsMode: 'fallback' });

    const handleSelect = () => {
        onSelect(mantle.assetId);
    };

    const { assetId, level } = mantle;

    const getLevel = () => {
        return (
            <TooltipItem
                content={t('common.mantle_tooltip', { lvl: level })}
                id={`mantle_lvl_${assetId}`}
                placement="top"
            >
                <div className={cn('bg-gray duck-badge generation level-tag', st.badge)}>
                    {`${level} LVL `}
                    <i className="fas fa-arrow-alt-circle-up" />
                </div>
            </TooltipItem>
        );
    };

    const isMaxLevel = level === 339;

    return (
        <Card
            background={`#${DUCK_COLORS.U}`}
            cover={<img src="/ducks/artefacts/mantle.svg" alt={t('mantle.free_mantle')} />}
            footer={{
                text: t('common.select'),
                onClick: handleSelect,
            }}
            isAuth={true}
        >
            <Title as="h3" size="h2" className={st.titleContainer}>
                {t('mantle.mantle')}
                {getLevel()}
            </Title>
            {isMaxLevel && <p className={st.warn}>{t('mantle.max_level')}</p>}
            <p className={st.text}>{t('mantle.text')}</p>
        </Card>
    );
};

export default MantleSelectorCard;
