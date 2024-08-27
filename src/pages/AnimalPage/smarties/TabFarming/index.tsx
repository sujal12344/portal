import React, { FC, useContext, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';

import { toEggs } from '$shared/domain/amounts';
import { TurtleLinks } from '$shared/utils/links';
import { AnimalType, IAnimalsDetails } from '$shared/types/animals';

import Text from '$/components/common/Text';
import Title from '$/components/common/Title';
import Button from '$/components/common/Button';
import { StakingItemContext, useStakingItemPrice } from '$/hooks/items/UseStakingItem';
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
import ListStakingItems from '../StakingItem/ListStakingItem/listStakingItem';

type TabFarmingProps = {
    animal: AnimalType;
    data: IAnimalsDetails | undefined;
};

const TabFarming: FC<TabFarmingProps> = ({ animal, data }: TabFarmingProps) => {
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation();
    const animalName = animal.toLowerCase();
    const { userHasStakingItems, changeNftId } = useContext(StakingItemContext);
    useEffect(() => {
        changeNftId(nftId);
    }, [changeNftId, nftId]);
    const { data: price } = useOracleStaticValue(`${animalName}PerchFee` as 'caninePerchFee' | 'felinePerchFee');
    const { data: stakingItemPrice } = useStakingItemPrice(Number(price));
    const isOwnedByCurrentAddress = useOwnedByCurrentAddress(animal);
    const discountedPrice = useDiscountedPrice(price);
    const { handleSend, handleBuyAndSend } = useFarmingHandlers(animal);
    const stakingItemPriceFormatting = Number(stakingItemPrice) / 1e8;
    const priceWithCuppon = Number(discountedPrice.spentCoupons) / 1e8;

    return (
        <>
            <Header
                title={
                    <Trans
                        i18nKey={`${animalName}_page.farming_tab.title`}
                        components={{ span: <Text className={st.transparentBlack} /> }}
                        values={{
                            value:
                                Math.round(Number(data?.farmingParams?.farmingPower)) ??
                                Math.round(Number(data?.farmingPower)),
                        }}
                    />
                }
                titleClassName={st.title}
            />

            <ContentBlock>
                <Title as="h3" size="h3" className={st.title}>
                    {t(`${animalName}_page.farming_tab.rules.title`)}
                </Title>

                <BulletList
                    items={GUIDE_TEXT(animalName, stakingItemPriceFormatting, priceWithCuppon)}
                    className={st.list}
                />

                <ExternalLink className={st.link} href={TurtleLinks.FarmingFullGuide}>
                    {t(`${animalName}_page.full_guide_link`)}
                </ExternalLink>
            </ContentBlock>

            {isOwnedByCurrentAddress && (
                <LockedIfBusy>
                    <ListStakingItems animalType={animal} />

                    {stakingItemPrice != null && (
                        <Button
                            fluid
                            size="big"
                            className={st.btn}
                            onClick={userHasStakingItems ? handleSend : handleBuyAndSend}
                        >
                            {userHasStakingItems || stakingItemPrice === 0
                                ? t(`${animalName}_page.farming_tab.button_free_text`)
                                : t(`${animalName}_page.farming_tab.button_text`, {
                                      value: toEggs(stakingItemPrice).toFixed(),
                                  })}
                        </Button>
                    )}

                    <Text transparent as="p" align="center" size="small" className={st.warningText}>
                        {!userHasStakingItems && t(`${animalName}_page.farming_tab.automatically_purchase`)}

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
