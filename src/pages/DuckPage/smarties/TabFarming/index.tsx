import { FC, useContext, useEffect, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { useParams } from 'react-router';

import { toEggs } from '$shared/domain/amounts';
import { DuckLinks } from '$shared/utils/links';

import Button from '$/components/common/Button';
import ExternalLink from '$/components/common/ExternalLink';
import Text from '$/components/common/Text';
import Title from '$/components/common/Title';
import { PerchContext, usePerches } from '$/hooks/items/UsePerches';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';

import BulletList from '../../components/BulletList';
import ContentBlock from '../../components/ContentBlock';
import Header from '../../components/Header';
import LockedIfBusy from '../../components/LockedIfBusy';
import { TRANSACTION_FEE } from '../../config';
import { useOwnedByCurrentAddress } from '../../hooks';
import ListPerches from '../PerchBlock/ListPerches/listPerches';
import GUIDE_TEXT from './config';
import useFarmingHandlers from './hooks';
import st from './TabFarming.module.scss';
import { IDuckDetailsLocked } from '$shared/types/ducks';
import useMistletoe from '$/pages/AnimalPage/hooks/useMistletoe';
import useDiscountedPrice from '$/hooks/balances/useDiscountedPrice';
import pricesAndBalanceService from '$/services/api/prices-and-balance';
import { selectFarmingButtonText } from '$/pages/AnimalPage/config';

const TabFarming: FC<{ data: IDuckDetailsLocked }> = ({ data }) => {
    const { owner } = data;
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation('AnimalPage');
    const { userHasPerches, changeNftId, perchColorLetter } = useContext(PerchContext);
    const isOwnedByCurrentAddress = useOwnedByCurrentAddress(owner);
    const { data: perchPrice } = useOracleStaticValue('perchFee');
    const { originalPrice = 0, spentCoupons = 0 } = useDiscountedPrice(perchPrice);
    const { handleSend, handleBuyAndSend } = useFarmingHandlers();
    const { data: isMistleToeStaked } = useMistletoe(owner);
    const [diffrence, setDiffrence] = useState<undefined | string>();

    const totalPrice = isMistleToeStaked ? originalPrice * 0.9 : originalPrice;
    const discount = Math.min(spentCoupons, totalPrice);
    const perchPriceForUser = totalPrice - discount;

    useEffect(() => {
        const calculateDiffrence = async (_perchPrice: number) => {
            const balance = await pricesAndBalanceService.getEggsBalance(owner);
            const diff = balance - _perchPrice;
            if (diff < 0) setDiffrence(toEggs(diff as integer).toFixed(2));
        };

        if (!userHasPerches && perchPriceForUser) {
            calculateDiffrence(perchPriceForUser as integer);
        }
    }, [perchPriceForUser, owner, userHasPerches]);

    useEffect(() => {
        if (nftId) {
            changeNftId(nftId);
        }
    }, [changeNftId, nftId]);

    return (
        <>
            <Header
                title={
                    <Trans
                        ns="AnimalPage"
                        i18nKey="farming_tab.title"
                        components={{ span: <Text className={st.transparentBlack} /> }}
                        values={{ value: data.farmingPower || data.farmingParams?.estimatedFarmingPower }}
                    />
                }
                titleClassName={st.title}
            />
            <ContentBlock>
                <Title as="h3" size="h3" className={st.title}>
                    {t('farming_tab.rules.title')}
                </Title>

                <BulletList items={GUIDE_TEXT} className={st.list} />
                <ExternalLink href={t('farming_tab.rules.guide_link')}>{DuckLinks.SendToFarmingFullGuide}</ExternalLink>
            </ContentBlock>
            {isOwnedByCurrentAddress && (
                <LockedIfBusy data={data}>
                    <ListPerches perchesList={usePerches} perchContext={PerchContext} isVeggFarming={false} />
                    {perchPrice != null && perchColorLetter !== '' ? (
                        <Button
                            fluid
                            size="big"
                            className={st.btn}
                            onClick={userHasPerches ? handleSend : handleBuyAndSend}
                        >
                            {userHasPerches
                                ? t('farming_tab.button_free_text')
                                : t(`farming_tab.${selectFarmingButtonText(perchPriceForUser, spentCoupons)}`, {
                                      eggValue: toEggs(perchPriceForUser as integer).toFixed(2),
                                      vEggsValue: toEggs(discount as integer).toFixed(2),
                                  })}
                            {diffrence !== undefined && (
                                <span className={st.tooltip}>
                                    {t('farming_tab.insufficient_funds_text', {
                                        value: Math.abs(Number(diffrence)).toFixed(2),
                                    })}
                                </span>
                            )}
                        </Button>
                    ) : null}
                    <Text transparent as="p" align="center" size="small" className={st.warningText}>
                        {!userHasPerches && t('farming_tab.automatically_purchase')}

                        <Text block>{t('farming_tab.transaction_fee', { value: TRANSACTION_FEE })}</Text>
                    </Text>
                </LockedIfBusy>
            )}
        </>
    );
};
export default TabFarming;
