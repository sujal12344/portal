import { FC, useContext, useEffect, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';

import { toEggs } from '$shared/domain/amounts';
import { AnimalType, IAnimalDetailsV2 } from '$shared/types/animals';
import { TurtleLinks } from '$shared/utils/links';

import Button from '$/components/common/Button';
import ExternalLink from '$/components/common/ExternalLink';
import Text from '$/components/common/Text';
import Title from '$/components/common/Title';
import useDiscountedPrice from '$/hooks/balances/useDiscountedPrice';
import { StakingItemContext } from '$/hooks/items/UseStakingItem';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';

import BulletList from '../../../DuckPage/components/BulletList';
import ContentBlock from '../../../DuckPage/components/ContentBlock';
import Header from '../../../DuckPage/components/Header';
import LockedIfBusy from '../../components/LockedIfBusy';
import { findFarmingFeeKey, selectFarmingButtonText, TRANSACTION_FEE } from '../../config';
import { useOwnedByCurrentAddress } from '../../hooks';
import ListStakingItems from '../StakingItem/ListStakingItem/listStakingItem';
import st from './TabFarming.module.scss';
import guideText from './config';
import useFarmingHandlers from './hooks';
import useAuth from '$/hooks/useAuth';
import pricesAndBalanceService from '$/services/api/prices-and-balance';
import useMistletoe from '../../hooks/useMistletoe';

type TabFarmingProps = {
    animal: AnimalType;
    data: IAnimalDetailsV2 | undefined;
};

const TabFarming: FC<TabFarmingProps> = ({ animal, data }: TabFarmingProps) => {
    const { nftId } = useParams<{ nftId: string }>();
    const { userAddress } = useAuth();
    const { t } = useTranslation();
    const animalName = animal.toLowerCase();
    const { userHasStakingItems, changeNftId } = useContext(StakingItemContext);
    useEffect(() => {
        if (nftId) {
            changeNftId(nftId);
        }
    }, [changeNftId, nftId]);
    const { data: price } = useOracleStaticValue(findFarmingFeeKey(animal));
    const isOwnedByCurrentAddress = useOwnedByCurrentAddress(animal);
    const {
        discountedPrice = 0,
        spentCoupons,
        originalPrice = 0,
    } = useDiscountedPrice(price as integer | undefined, animal === AnimalType.TURTLES);
    const { data: isMistleToeStaked } = useMistletoe(userAddress);

    const buyPrice =
        isMistleToeStaked && animal !== AnimalType.TURTLES ? discountedPrice - originalPrice * 0.1 : discountedPrice;

    const { handleSend, handleBuyAndSend } = useFarmingHandlers(animal);
    const buyPriceFormatting = Number(buyPrice) / 1e8;
    const priceWithCuppon = Number(spentCoupons) / 1e8;

    const [diffrence, setDiffrence] = useState<undefined | string>();

    useEffect(() => {
        const calculateDiffrence = async (_perchPrice: number) => {
            const balance = await pricesAndBalanceService.getEggsBalance(userAddress);
            const diff = balance - _perchPrice;
            if (diff < 0) setDiffrence(toEggs(diff as integer).toFixed(2));
        };

        if (!userHasStakingItems && buyPrice) {
            calculateDiffrence(buyPrice as integer);
        }
    }, [buyPrice, userAddress, userHasStakingItems]);

    return (
        <>
            <Header
                title={
                    <Trans
                        i18nKey={`${animalName}_page.farming_tab.title`}
                        components={{ span: <Text className={st.transparentBlack} /> }}
                        values={{
                            value: data?.farmingPower ?? data?.farmingParams?.estimatedFarmingPower,
                        }}
                    />
                }
                titleClassName={st.title}
            />

            <ContentBlock>
                <Title as="h3" size="h3" className={st.title}>
                    {t(`${animalName}_page.farming_tab.rules.title`)}
                </Title>

                <BulletList items={guideText(animalName, buyPriceFormatting, priceWithCuppon)} className={st.list} />

                <ExternalLink className={st.link} href={TurtleLinks.FarmingFullGuide}>
                    {t(`${animalName}_page.full_guide_link`)}
                </ExternalLink>
            </ContentBlock>

            {isOwnedByCurrentAddress && (
                <LockedIfBusy animalType={animal}>
                    <ListStakingItems animalType={animal} />

                    {buyPrice != null && (
                        <Button
                            fluid
                            size="big"
                            className={st.btn}
                            disabled={diffrence !== undefined}
                            onClick={userHasStakingItems ? handleSend : handleBuyAndSend}
                        >
                            {userHasStakingItems || buyPrice === 0
                                ? t(`${animalName}_page.farming_tab.button_free_text`)
                                : t(
                                      `${animalName}_page.farming_tab.${selectFarmingButtonText(buyPrice, spentCoupons)}`,
                                      {
                                          eggValue: toEggs(buyPrice as integer).toFixed(2),
                                          vEggsValue: toEggs(spentCoupons as integer).toFixed(2),
                                      },
                                  )}
                            {diffrence !== undefined && (
                                <span className={st.tooltip}>
                                    {t('duckpage.farming_tab.insufficient_funds_text', {
                                        value: Math.abs(Number(diffrence)).toFixed(2),
                                    })}
                                </span>
                            )}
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
