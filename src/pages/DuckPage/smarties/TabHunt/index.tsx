import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import { DECIMAL } from '$shared/constants';

import Text from '$/components/common/Text';
import Title from '$/components/common/Title';
import Button from '$/components/common/Button';
import ExternalLink from '$/components/common/ExternalLink';
import { useGlasses } from '$/hooks/items/useGlasses';
import useDappStatic from '$/hooks/dapp/useDappStatic';
import useFeatureFlag from '$/hooks/features/useFeatureFlag';
import duckHuntService from '$/services/api/duck-hunt';

import Header from '../../components/Header';
import BulletList from '../../components/BulletList';
import ContentBlock from '../../components/ContentBlock';
import LockedIfBusy from '../../components/LockedIfBusy';
import { useOwnedByCurrentAddress } from '../../hooks';
import { TRANSACTION_FEE } from '../../config';
import GlassesBlock from '../GlassesBlock';
import DuckPowerBlock from '../DuckPowerBlock';
import useHuntHandlers from './hooks';
import RULES from './config';
import st from './TabHunt.module.scss';

const TabHunt: FC = () => {
    const { t } = useTranslation();

    const { data: glassesPrice } = useDappStatic(duckHuntService, 'accessItemPrice');
    const isHuntDisabled = useFeatureFlag('HUNT_DISABLED');
    const { data: glassesCount } = useGlasses();
    const { handleSend, handleBuyAndSend } = useHuntHandlers();

    const isOwnedByCurrentAddress = useOwnedByCurrentAddress();
    const userHasGlasses = Boolean(glassesCount);
    const glassesPriceTitle = glassesPrice ? glassesPrice / DECIMAL.SPICE : 0;

    return (
        <>
            <Header className={st.block} titleClassName={st.container} title={t('duckpage.hunt_tab.title')}>
                <ContentBlock>
                    <Title as="p" size="h3" className={st.container}>
                        {t('duckpage.hunt_tab.rules.title')}
                    </Title>

                    <div className={st.textBlock}>
                        <BulletList items={RULES} className={st.container} />
                    </div>

                    <ExternalLink className={st.link} href={t('duckpage.hunt_tab.rules.links.landing.href')}>
                        {t('duckpage.hunt_tab.rules.links.landing.title')}
                    </ExternalLink>
                </ContentBlock>
            </Header>

            {isOwnedByCurrentAddress && !isHuntDisabled && (
                <LockedIfBusy className={st.lockedContainer}>
                    <div className={st.block}>
                        <DuckPowerBlock />

                        <GlassesBlock />
                    </div>

                    <Button
                        fluid
                        size="big"
                        className={st.btn}
                        onClick={userHasGlasses ? handleSend : handleBuyAndSend}
                    >
                        {t(`duckpage.hunt_tab.button_${userHasGlasses ? 'with' : 'without'}_glasses_text`, {
                            price: glassesPriceTitle,
                        })}
                    </Button>

                    <Text transparent as="p" align="center" size="small" className={st.warningText}>
                        {!userHasGlasses && t('duckpage.hunt_tab.automatically_purchase')}

                        <Text block>{t('duckpage.hunt_tab.transaction_fee', { value: TRANSACTION_FEE })}</Text>
                    </Text>
                </LockedIfBusy>
            )}
        </>
    );
};

export default TabHunt;
