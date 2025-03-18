import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';

import Title from '$/components/common/Title';
import useDuckDetailsV2 from '$/hooks/duck/useDuckDetailsV2';

import ContentBlock from '../../components/ContentBlock';
import st from './DuckPowerBlock.module.scss';
import DuckPowerItem from './DuckPowerItem';

const DuckPowerBlock: FC = () => {
    const { t } = useTranslation();
    const { nftId } = useParams<{ nftId: duckId }>();
    const {
        data,
    }: { data?: { hunt?: { dailyLimit?: number; totalCapacity?: number; laidEggs?: number; maxRadius?: number } } } =
        nftId ? useDuckDetailsV2(nftId) : { data: { hunt: {} } };
    const { hunt: { dailyLimit = 0, totalCapacity = 0, laidEggs = 0, maxRadius = 0 } = {} } = data ?? {};

    return (
        <ContentBlock noPadding>
            <Title as="p" size="h3" className={st.container}>
                {t('duckpage.hunt_tab.power.title')}
            </Title>

            <div className={st.data}>
                <DuckPowerItem title="duckpage.hunt_tab.power.perDay" value={dailyLimit} withBrilliant />
                <DuckPowerItem
                    title="duckpage.hunt_tab.power.total"
                    value={`${Math.max(totalCapacity - laidEggs, 0)}/${totalCapacity}`}
                    withBrilliant
                />
                <DuckPowerItem
                    title="duckpage.hunt_tab.power.radius"
                    value={t('duckpage.hunt_tab.power.km', { value: (maxRadius / 1000).toFixed(2) })}
                />
            </div>
        </ContentBlock>
    );
};

export default DuckPowerBlock;
