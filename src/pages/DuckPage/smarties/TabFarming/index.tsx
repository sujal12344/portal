import React, { FC, useContext, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';

import { int } from '$shared/utils';
import { toEggs } from '$shared/domain/amounts';

import { useDuckDetails } from '$/hooks/duck';
import { usePerchPrice } from '$/hooks/items';
import Text from '$/components/common/Text';
import Title from '$/components/common/Title';
import Button from '$/components/common/Button';
import ExternalLink from '$/components/common/ExternalLink';
import { PerchContext } from '$/hooks/items/UsePerches';

import Header from '../../components/Header';
import BulletList from '../../components/BulletList';
import ContentBlock from '../../components/ContentBlock';
import LockedIfBusy from '../../components/LockedIfBusy';
import { useOwnedByCurrentAddress } from '../../hooks';
import { TRANSACTION_FEE } from '../../config';
import useFarmingHandlers from './hooks';
import GUIDE_TEXT from './config';
import st from './TabFarming.module.scss';
import ListPerches from '../PerchBlock/ListPerches/listPerches';

const TabFarming: FC = () => {
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation();

    const { data: { eggProduction } = {} } = useDuckDetails(nftId);
    const { data: perchPrice } = usePerchPrice();
    const price = toEggs(perchPrice?.discountedPrice || int(0));
    const spent = toEggs(perchPrice?.spentCoupons || int(0));
    const { userHasPerches, changeNftId, perchColorLetter } = useContext(PerchContext);
    const isOwnedByCurrentAddress = useOwnedByCurrentAddress();
    useEffect(() => {
        changeNftId(nftId);
    }, [changeNftId, nftId]);

    const { handleSend, handleBuyAndSend } = useFarmingHandlers();
    return (
        <>
            <Header
                title={
                    <Trans
                        i18nKey="duckpage.farming_tab.title"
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

            {isOwnedByCurrentAddress && (
                <LockedIfBusy>
                    <ListPerches />
                    {perchPrice != null && perchColorLetter !== '' ? (
                        <Button
                            fluid
                            size="big"
                            className={st.btn}
                            onClick={userHasPerches ? handleSend : handleBuyAndSend}
                        >
                            {userHasPerches || price === 0
                                ? t('duckpage.farming_tab.button_free_text', {})
                                : t('duckpage.farming_tab.button_text', {
                                      value: price.toFixed(1),
                                      spentValue: spent,
                                  })}
                        </Button>
                    ) : null}
                    <Text transparent as="p" align="center" size="small" className={st.warningText}>
                        {!userHasPerches && t('duckpage.farming_tab.automatically_purchase')}

                        <Text block>{t('duckpage.farming_tab.transaction_fee', { value: TRANSACTION_FEE })}</Text>
                    </Text>
                </LockedIfBusy>
            )}
        </>
    );
};

export default TabFarming;
