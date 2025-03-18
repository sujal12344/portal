import { FC, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';

import Button from '$/components/common/Button';
import Text from '$/components/common/Text';
import Title from '$/components/common/Title';
import { ROUTES } from '$/constants';
import { useDuckAtWarsDetails, useDuckAtWarsStats } from '$/hooks/duck';
import { useCollectiveFarmsBalance } from '$/hooks/farms';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useDuckDetailsV2 from '$/hooks/duck/useDuckDetailsV2';

import CancelBtn from '../../components/CancelBtn';
import ContentBlock from '../../components/ContentBlock';
import Mantle from '../../components/Mantle';
import Statistics from '../../components/Statistics';
import { getCurrentFarmData } from '../../config';
import { useCollectiveFarm } from '../../hooks';
import ChooseCollectiveFarm from '../ChooseCollectiveFarm';
import st from './InWars.module.scss';
import getStatistics from './config';
import { useMantle, useWarsTabHandlers } from './hooks';

const InWars: FC = () => {
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation();

    const [isShownFarmBlock, setShowFarmBlock] = useState(false);
    const [isShownUpgradeMantle, setShowUpgradeMantle] = useState(false);

    const { data: farms = [] } = useCollectiveFarmsBalance();
    const { data: { assetId = '' } = {} } = useDuckDetailsV2(nftId || '');
    const { data } = useDuckAtWarsStats(assetId);
    const { data: warsDetails } = useDuckAtWarsDetails(assetId);
    const { handleUnstake } = useWarsTabHandlers();

    const stats = data?.stats;

    const { farmContract = '', selectFarmContract = '', lvl } = warsDetails || {};

    const handleToggleFarmBlock = useEffectiveCallback(() => setShowFarmBlock((isShown) => !isShown));

    const handleToggleUpgradeMantle = useEffectiveCallback(() => setShowUpgradeMantle((isShown) => !isShown));

    const { currentFarm, setCurrentFarm, handleChangeFarm } = useCollectiveFarm({
        afterChangeCollectiveFarm: handleToggleFarmBlock,
    });

    const { currentLevel, upgradePrice, selectedLevel, setUpgradeData, handleUpgradeMantle } = useMantle({
        afterUpgradeMantle: handleToggleUpgradeMantle,
    });

    const handleSelectLevel = useEffectiveCallback((newSelectedLevel) => {
        setUpgradeData({ selectedLevel: newSelectedLevel });
    });

    return (
        <div className={st.content}>
            <ContentBlock id="statisticsBlock">
                <Title as="p" size="h3" className={st.title}>
                    {t('duckpage.main_tab.in_wars.title')}
                </Title>

                <Statistics
                    items={getStatistics({
                        t,
                        stats,
                        currentFarm: getCurrentFarmData(farms, farmContract),
                        selectFarm: getCurrentFarmData(farms, selectFarmContract),
                        lvl,
                    })}
                />
            </ContentBlock>

            {isShownFarmBlock && (
                <ContentBlock>
                    <Title as="h2" size="h3" className={st.collectiveFarmTitle}>
                        {t('duckpage.main_tab.in_wars.change_farm.title')}
                    </Title>

                    <Text as="p" className={st.disclaimer}>
                        {t('duckpage.main_tab.in_wars.change_farm.disclaimer')}
                    </Text>

                    <ChooseCollectiveFarm
                        darkTheme
                        className={st.field}
                        currentFarm={currentFarm}
                        setCurrentFarm={setCurrentFarm}
                    />

                    <Button fluid className={st.field} onClick={handleChangeFarm}>
                        {t('duckpage.main_tab.in_wars.save_btn')}
                    </Button>

                    <CancelBtn className={st.cancelBtn} scrollTo="statisticsBlock" onClick={handleToggleFarmBlock} />
                </ContentBlock>
            )}

            {!isShownFarmBlock && (
                <Button fluid size="big" className={st.field} color="darkGray" onClick={handleToggleFarmBlock}>
                    {t('duckpage.main_tab.in_wars.change_cf_btn')}
                </Button>
            )}

            {isShownUpgradeMantle && (
                <ContentBlock className={st.field}>
                    <Mantle
                        alwaysOpened
                        className={st.upgradeMantle}
                        currentLevel={currentLevel}
                        min={currentLevel + 1}
                        selectedLevel={selectedLevel}
                        onSelectedLevel={handleSelectLevel}
                    />

                    <Button fluid onClick={handleUpgradeMantle}>
                        {t('duckpage.main_tab.in_wars.save_mantle_btn', { upgradePrice })}
                    </Button>

                    <CancelBtn
                        className={st.cancelBtn}
                        scrollTo="statisticsBlock"
                        onClick={handleToggleUpgradeMantle}
                    />
                </ContentBlock>
            )}

            {!isShownUpgradeMantle && (
                <Button fluid size="big" className={st.field} color="darkGray" onClick={handleToggleUpgradeMantle}>
                    {t('duckpage.main_tab.in_wars.upgrade_btn')}
                </Button>
            )}

            <Button fluid size="big" className={st.field} color="darkGray" onClick={handleUnstake}>
                {t('duckpage.main_tab.in_wars.unstake_btn')}
            </Button>

            <Button fluid size="big" className={st.field} href={ROUTES.FIGHT}>
                {t('duckpage.main_tab.in_wars.play_btn')}
            </Button>
        </div>
    );
};

export default InWars;
