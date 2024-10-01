import React, { FC } from 'react';
import { useTranslation } from 'react-i18next';

import { DuckLinks } from '$shared/utils/links';

import { useMantles } from '$/hooks/items';
import Text from '$/components/common/Text';
import Title from '$/components/common/Title';
import Button from '$/components/common/Button';
import ExternalLink from '$/components/common/ExternalLink';

import Header from '../../components/Header';
import BulletList from '../../components/BulletList';
import ContentBlock from '../../components/ContentBlock';
import LockedIfBusy from '../../components/LockedIfBusy';
import ChooseCollectiveFarm from '../ChooseCollectiveFarm';
import { useOwnedByCurrentAddress } from '../../hooks';
import { TRANSACTION_FEE } from '../../config';
import NoMantle from '../NoMantle';
import ChooseMantle from '../ChooseMantle';
import useWars from './hooks';
import RULES from './config';
import st from './TabWars.module.scss';

const TabWars: FC<{ owner: string }> = ({ owner }) => {
    const { t } = useTranslation();

    const { data: mantles } = useMantles();

    const isOwnedByCurrentAddress = useOwnedByCurrentAddress(owner);
    const userHasMantles = Boolean(mantles?.length);

    const {
        currentFarm,
        selectedMantleId,
        selectedLevel,
        upgradePrice,
        handleSendAtWars,
        setCurrentFarm,
        setUpgradeData,
    } = useWars();

    return (
        <>
            <Header className={st.container} titleClassName={st.container} title={t('duckpage.wars_tab.title')}>
                <ContentBlock>
                    <Title as="p" size="h3" className={st.container}>
                        {DuckLinks.DuckWarsFullGuide}
                    </Title>

                    <BulletList items={RULES} className={st.container} />

                    <ExternalLink href={t('duckpage.wars_tab.rules.guide_link')}>
                        {t('duckpage.full_guide_link')}
                    </ExternalLink>
                </ContentBlock>
            </Header>

            {isOwnedByCurrentAddress && (
                <LockedIfBusy className={st.lockedContainer}>
                    {userHasMantles && (
                        <>
                            <div className={st.container}>
                                <ChooseMantle
                                    selectedLevel={selectedLevel}
                                    selectedMantleId={selectedMantleId}
                                    setUpgradeData={setUpgradeData}
                                />
                            </div>

                            <Title as="h3" size="h3" className={st.container}>
                                {t('duckpage.wars_tab.collective_farm.title')}
                            </Title>

                            <ChooseCollectiveFarm
                                className={st.container}
                                currentFarm={currentFarm}
                                setCurrentFarm={setCurrentFarm}
                            />
                        </>
                    )}

                    {!userHasMantles && <NoMantle />}

                    <Button disabled={!selectedMantleId} fluid size="big" className={st.btn} onClick={handleSendAtWars}>
                        {upgradePrice
                            ? t('duckpage.wars_tab.send_btn_with_price', { value: upgradePrice })
                            : t('duckpage.wars_tab.send_btn')}
                    </Button>

                    <Text transparent as="p" align="center" size="small" className={st.warningText}>
                        {!userHasMantles && t('duckpage.wars_tab.automatically_purchase')}

                        <Text block>{t('duckpage.wars_tab.transaction_fee', { value: TRANSACTION_FEE })}</Text>
                    </Text>
                </LockedIfBusy>
            )}
        </>
    );
};

export default TabWars;
