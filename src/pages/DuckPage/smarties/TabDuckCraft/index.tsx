import React, { FC } from 'react';
import { useTranslation } from 'react-i18next';

import { ROUTES } from '$/constants';
import Text from '$/components/common/Text';
import Title from '$/components/common/Title';
import Button from '$/components/common/Button';
import ExternalLink from '$/components/common/ExternalLink';

import Header from '../../components/Header';
import BulletList from '../../components/BulletList';
import ContentBlock from '../../components/ContentBlock';
import PickaxeBlock from '../PickaxeBlock';
import { useOwnedByCurrentAddress } from '../../hooks';
import { TRANSACTION_FEE } from '../../config';
import GUIDE_TEXT from './config';
import st from './TabDuckCraft.module.scss';

const TabDuckCraft: FC = () => {
    const { t } = useTranslation();

    const isOwnedByCurrentAddress = useOwnedByCurrentAddress();
    const userHasPickaxes = false;

    return (
        <>
            <Header title={t('duckpage.duckcraft_tab.title')} />

            <div className={st.content}>
                <ContentBlock>
                    <Title as="h3" size="h3" className={st.title}>
                        {t('duckpage.duckcraft_tab.rules.title')}
                    </Title>

                    <BulletList className={st.list} items={GUIDE_TEXT} />

                    <ExternalLink href={ROUTES.HOME}>{t('duckpage.full_guide_link')}</ExternalLink>
                </ContentBlock>

                {isOwnedByCurrentAddress && (
                    <>
                        <PickaxeBlock />

                        <Button fluid size="big" className={st.btn}>
                            {t(`duckpage.duckcraft_tab.button_${userHasPickaxes ? 'with' : 'without'}_pickaxe_text`)}
                        </Button>

                        <Text transparent as="p" align="center" size="small" className={st.warningText}>
                            {!userHasPickaxes && t('duckpage.duckcraft_tab.automatically_purchase')}

                            <Text block>{t('duckpage.duckcraft_tab.transaction_fee', { value: TRANSACTION_FEE })}</Text>
                        </Text>
                    </>
                )}
            </div>
        </>
    );
};

export default TabDuckCraft;
