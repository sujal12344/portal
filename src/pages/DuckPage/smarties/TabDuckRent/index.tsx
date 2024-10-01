import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import { DECIMAL } from '$shared/constants';
import { DuckLinks } from '$shared/utils/links';

import Title from '$/components/common/Title';
import Button from '$/components/common/Button';
import { useGlasses } from '$/hooks/items/useGlasses';
import useDappStatic from '$/hooks/dapp/useDappStatic';
import duckHuntService from '$/services/api/duck-hunt';
import ExternalLink from '$/components/common/ExternalLink';

import Header from '../../components/Header';
import BulletList from '../../components/BulletList';
import ContentBlock from '../../components/ContentBlock';
import { useOwnedByCurrentAddress } from '../../hooks';
import useDuckRentHandlers from './hooks/useDuckRentHandlers';
import GUIDE_TEXT from './config';
import st from './TabDuckRent.module.css';
import GlassesBlock from '../GlassesBlock';
import RewardRatio from './RewardRatio';
import LockTime from './LockTime';

const TabDuckRent: FC<{ owner: string }> = ({ owner }) => {
    const { t } = useTranslation();
    const { data: glassesCount } = useGlasses();
    const { data: glassesPrice } = useDappStatic(duckHuntService, 'accessItemPrice');
    const isOwnedByCurrentAddress = useOwnedByCurrentAddress(owner);
    const { loading, handleSend, handleBuyAndSend } = useDuckRentHandlers();
    const userHasGlasses = Boolean(glassesCount);
    const glassesPriceTitle = glassesPrice ? glassesPrice / DECIMAL.SPICE : 0;

    return (
        <>
            <Header title={t('duckpage.rent_tab.title')} titleClassName={st.title} />

            <div className={st.content}>
                <ContentBlock>
                    <Title as="h3" size="h3" className={st.title}>
                        {t('duckpage.rent_tab.rules.title')}
                    </Title>
                    <Title as="h4" size="h4" className={st.subtitle}>
                        {t('duckpage.rent_tab.rules.subtitle')}
                    </Title>

                    <BulletList className={st.list} items={GUIDE_TEXT} />

                    <ExternalLink className={st.link} href={DuckLinks.Rental_SendToRental}>
                        {t('duckpage.rent_tab.rent_a_duck.title')}
                    </ExternalLink>
                </ContentBlock>
                {isOwnedByCurrentAddress && (
                    <>
                        <RewardRatio />

                        <LockTime />

                        <GlassesBlock />

                        <Button
                            fluid
                            size="big"
                            className={st.btn}
                            disabled={loading}
                            onClick={userHasGlasses ? handleSend : handleBuyAndSend}
                        >
                            {t(`duckpage.rent_tab.button_${userHasGlasses ? 'with' : 'without'}_glasses_text`, {
                                price: glassesPriceTitle,
                            })}
                        </Button>
                    </>
                )}
            </div>
        </>
    );
};

export default TabDuckRent;
