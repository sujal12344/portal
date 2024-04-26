import React from 'react';
import { useTranslation } from 'react-i18next';

import LinearBlock from '$/components/LinearBlock';

interface Props {
    growth: number;
    feedNeeded: number;
}

const LevelBlock = ({ growth, feedNeeded }: Props): JSX.Element => {
    const { t } = useTranslation();

    return (
        <LinearBlock
            title={t('duckling_page.blocks.current_level.title')}
            bgColor="#569C3A"
            paintPercentage={Math.min((growth / feedNeeded) * 100, 100)}
        >
            <span>{growth / feedNeeded}</span>
        </LinearBlock>
    );
};

export default LevelBlock;
