import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import { DuckLinks } from '$shared/utils/links';

import Button from '$/components/common/Button';
import ExternalLink from '$/components/common/ExternalLink';
import Text from '$/components/common/Text';
import Title from '$/components/common/Title';
import { useMantles } from '$/hooks/items';

import BulletList from '../../components/BulletList';
import ContentBlock from '../../components/ContentBlock';
import Header from '../../components/Header';
import LockedIfBusy from '../../components/LockedIfBusy';
import { TRANSACTION_FEE } from '../../config';
import { useOwnedByCurrentAddress } from '../../hooks';
import ChooseCollectiveFarm from '../ChooseCollectiveFarm';
import ChooseMantle from '../ChooseMantle';
import NoMantle from '../NoMantle';
import st from './TabWars.module.scss';
import RULES from './config';
import useWars from './hooks';
import { IDuckDetailsLocked } from '$shared/types/ducks';

const TabWars: FC<{ data: IDuckDetailsLocked }> = ({ data }) => {
    const { t } = useTranslation();
    const { owner } = data;
    const { data: mantles = [] } = useMantles();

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
                <LockedIfBusy data={data} className={st.lockedContainer}>
                    {userHasMantles && (
                        <>
                            <div className={st.container}>
                                <ChooseMantle
                                    mantles={mantles}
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
