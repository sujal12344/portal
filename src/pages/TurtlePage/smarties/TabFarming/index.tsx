import React, { FC, useContext, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';

import { toEggs } from '$shared/domain/amounts';
import { int } from '$shared/utils';

import Text from '$/components/common/Text';
import Title from '$/components/common/Title';
import Button from '$/components/common/Button';
import { SandContext, useSandPrice } from '$/hooks/items/UseSand';

import Header from '../../../DuckPage/components/Header';
import BulletList from '../../../DuckPage/components/BulletList';
import ContentBlock from '../../../DuckPage/components/ContentBlock';
import LockedIfBusy from '../../../DuckPage/components/LockedIfBusy';
import { useOwnedByCurrentAddress } from '../../hooks';
import { TRANSACTION_FEE } from '../../config';
import useFarmingHandlers from './hooks';
import GUIDE_TEXT from './config';
import st from './TabFarming.module.scss';
import ListSands from '../SandBlock/ListSands/listSands';

const TabFarming: FC = () => {
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation();

    const { userHasSands, changeNftId, farmPower } = useContext(SandContext);

    useEffect(() => {
        changeNftId(nftId);
    }, [changeNftId, nftId]);
    const { data: perchPrice } = useSandPrice();
    const turtlePrice = toEggs(perchPrice?.discountedPrice || int(0));
    const turtleSpentCoupons = toEggs(perchPrice?.spentCoupons || int(0));
    const isOwnedByCurrentAddress = useOwnedByCurrentAddress();
    const { handleSend, handleBuyAndSend } = useFarmingHandlers();

    return (
        <>
            <Header
                title={
                    <Trans
                        i18nKey="turtlepage.farming_tab.title"
                        components={{ span: <Text className={st.transparentBlack} /> }}
                        values={{ value: farmPower }}
                    />
                }
                titleClassName={st.title}
            />

            <ContentBlock>
                <Title as="h3" size="h3" className={st.title}>
                    {t('turtlepage.farming_tab.rules.title')}
                </Title>

                <BulletList items={GUIDE_TEXT} className={st.list} />
            </ContentBlock>

            {isOwnedByCurrentAddress && (
                <LockedIfBusy>
                    <ListSands />

                    {perchPrice != null && (
                        <Button
                            fluid
                            size="big"
                            className={st.btn}
                            onClick={userHasSands ? handleSend : handleBuyAndSend}
                        >
                            {userHasSands || turtlePrice === 0
                                ? t('duckpage.farming_tab.button_free_text', {})
                                : t('duckpage.farming_tab.button_text', {
                                      value: turtlePrice.toFixed(),
                                      spentValue: turtleSpentCoupons,
                                  })}
                        </Button>
                    )}

                    <Text transparent as="p" align="center" size="small" className={st.warningText}>
                        {!userHasSands && t('turtlepage.farming_tab.automatically_purchase')}

                        <Text block>{t('turtlepage.farming_tab.transaction_fee', { value: TRANSACTION_FEE })}</Text>
                    </Text>
                </LockedIfBusy>
            )}
        </>
    );
};

export default TabFarming;
