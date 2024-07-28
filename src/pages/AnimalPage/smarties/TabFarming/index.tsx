import React, { FC, useContext, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';

import { toEggs } from '$shared/domain/amounts';
import { TurtleLinks } from '$shared/utils/links';
import { AnimalType } from '$shared/types/animals';

import Text from '$/components/common/Text';
import Title from '$/components/common/Title';
import Button from '$/components/common/Button';
import { DockingContext, useDockingPrice } from '$/hooks/items/UseDocking';
import ExternalLink from '$/components/common/ExternalLink';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useDiscountedPrice from '$/hooks/balances/useDiscountedPrice';

import Header from '../../../DuckPage/components/Header';
import BulletList from '../../../DuckPage/components/BulletList';
import ContentBlock from '../../../DuckPage/components/ContentBlock';
import LockedIfBusy from '../../../DuckPage/components/LockedIfBusy';
import { useOwnedByCurrentAddress } from '../../hooks';
import { TRANSACTION_FEE } from '../../config';
import useFarmingHandlers from './hooks';
import GUIDE_TEXT from './config';
import st from './TabFarming.module.scss';
import ListDockings from '../SandBlock/ListDockings/listDockings';

type TabFarmingProps = {
    animal: AnimalType;
};

const TabFarming: FC<TabFarmingProps> = ({ animal }: TabFarmingProps) => {
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation();
    const animalName = animal.toLowerCase();
    const { userHasDockings, changeNftId, farmPower } = useContext(DockingContext);

    useEffect(() => {
        changeNftId(nftId);
    }, [changeNftId, nftId]);
    const { data: price } = useOracleStaticValue('caninePerchFee');
    const { data: dockingPrice } = useDockingPrice(Number(price));
    const isOwnedByCurrentAddress = useOwnedByCurrentAddress(animal);
    const discountedPrice = useDiscountedPrice(price);
    const { handleSend, handleBuyAndSend } = useFarmingHandlers(animal);
    const dockingPriceFormatting = Number(dockingPrice) / 1e8;
    const duckingPriceWithCuppon = Number(discountedPrice.spentCoupons) / 1e8;

    return (
        <>
            <Header
                title={
                    <Trans
                        i18nKey={`${animalName}_page.farming_tab.title`}
                        components={{ span: <Text className={st.transparentBlack} /> }}
                        values={{ value: farmPower }}
                    />
                }
                titleClassName={st.title}
            />

            <ContentBlock>
                <Title as="h3" size="h3" className={st.title}>
                    {t(`${animalName}_page.farming_tab.rules.title`)}
                </Title>

                <BulletList
                    items={GUIDE_TEXT(animalName, dockingPriceFormatting, duckingPriceWithCuppon)}
                    className={st.list}
                />

                <ExternalLink className={st.link} href={TurtleLinks.FarmingFullGuide}>
                    {t(`${animalName}_page.full_guide_link`)}
                </ExternalLink>
            </ContentBlock>

            {isOwnedByCurrentAddress && (
                <LockedIfBusy>
                    <ListDockings animalType={animal} />

                    {dockingPrice != null && (
                        <Button
                            fluid
                            size="big"
                            className={st.btn}
                            onClick={userHasDockings ? handleSend : handleBuyAndSend}
                        >
                            {userHasDockings || dockingPrice === 0
                                ? t(`${animalName}_page.farming_tab.button_free_text`)
                                : t(`${animalName}_page.farming_tab.button_text`, {
                                      value: toEggs(dockingPrice).toFixed(),
                                  })}
                        </Button>
                    )}

                    <Text transparent as="p" align="center" size="small" className={st.warningText}>
                        {!userHasDockings && t(`${animalName}_page.farming_tab.automatically_purchase`)}

                        <Text block>
                            {t(`${animalName}_page.farming_tab.transaction_fee`, { value: TRANSACTION_FEE })}
                        </Text>
                    </Text>
                </LockedIfBusy>
            )}
        </>
    );
};

export default TabFarming;
