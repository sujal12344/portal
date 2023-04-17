import React, { FC } from 'react';
import { useTranslation } from 'react-i18next';

import { useSuits } from '$/hooks/items';
import Text from '$/components/common/Text';
import Title from '$/components/common/Title';
import Button from '$/components/common/Button';
import ExternalLink from '$/components/common/ExternalLink';

import Header from '../../components/Header';
import BulletList from '../../components/BulletList';
import ContentBlock from '../../components/ContentBlock';
import LockedIfBusy from '../../components/LockedIfBusy';
import { useOwnedByCurrentAddress } from '../../hooks';
import { TRANSACTION_FEE } from '../../config';
import SuitBlock from '../SuitBlock';
import useMetaraceHandlers from './hooks';
import { EXTERNAL_LINKS, GUIDE_TEXT } from './config';
import st from './TabMetarace.module.scss';

const TabMetarace: FC = () => {
    const { t } = useTranslation();

    const { data: suitsCount } = useSuits();
    const { handleSend, handleBuyAndSend } = useMetaraceHandlers();

    const isOwnedByCurrentAddress = useOwnedByCurrentAddress();
    const userHasSuits = Boolean(suitsCount);

    return (
        <>
            <Header title={t('duckpage.metarace_tab.title')} titleClassName={st.title} />

            <ContentBlock>
                <Title as="h3" size="h3" className={st.title}>
                    {t('duckpage.metarace_tab.rules.title')}
                </Title>

                <BulletList className={st.list} items={GUIDE_TEXT} />

                {EXTERNAL_LINKS.map(({ slug, textKey }) => (
                    <ExternalLink href={t(`duckpage.metarace_tab.rules.${slug}`)} className={st.link} key={slug}>
                        {t(textKey)}
                    </ExternalLink>
                ))}
            </ContentBlock>

            {isOwnedByCurrentAddress && (
                <LockedIfBusy>
                    <SuitBlock />

                    <Button fluid size="big" className={st.btn} onClick={userHasSuits ? handleSend : handleBuyAndSend}>
                        {t(`duckpage.metarace_tab.button_${userHasSuits ? 'with' : 'without'}_suit_text`)}
                    </Button>

                    <Text transparent as="p" align="center" size="small" className={st.warningText}>
                        {!userHasSuits && t('duckpage.metarace_tab.automatically_purchase')}

                        <Text block>{t('duckpage.metarace_tab.transaction_fee', { value: TRANSACTION_FEE })}</Text>
                    </Text>
                </LockedIfBusy>
            )}
        </>
    );
};

export default TabMetarace;
