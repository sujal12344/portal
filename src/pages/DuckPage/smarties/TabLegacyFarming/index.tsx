import React, { FC, useContext, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';

import { useDuckDetails } from '$/hooks/duck';
import Text from '$/components/common/Text';
import Title from '$/components/common/Title';
import ExternalLink from '$/components/common/ExternalLink';
import { LegacyPerchContext } from '$/hooks/items/useLegacyPerches';

import Header from '../../components/Header';
import BulletList from '../../components/BulletList';
import ContentBlock from '../../components/ContentBlock';
import GUIDE_TEXT from './config';
import st from './TabLegacyFarming.module.scss';

const TabLegacyFarming: FC = () => {
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation();

    const { data: { eggProduction } = {} } = useDuckDetails(nftId);

    const { changeNftId } = useContext(LegacyPerchContext);
    useEffect(() => {
        changeNftId(nftId);
    }, [changeNftId, nftId]);

    return (
        <>
            <Header
                title={
                    <Trans
                        i18nKey="duckpage.farming_tab.legacy_title"
                        components={{ span: <Text className={st.transparentBlack} /> }}
                        values={{ value: eggProduction }}
                    />
                }
                titleClassName={st.title}
            />

            <ContentBlock>
                <Title as="h3" size="h3" className={st.title}>
                    {t('duckpage.farming_tab.rules.title')}
                </Title>

                <BulletList items={GUIDE_TEXT} className={st.list} />

                <ExternalLink href={t('duckpage.farming_tab.rules.guide_link')}>
                    {t('duckpage.full_guide_link')}
                </ExternalLink>
            </ContentBlock>
        </>
    );
};

export default TabLegacyFarming;
