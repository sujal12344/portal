import cn from 'classnames';
import { FC, useContext, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';

import { MUTANT_COLORS } from '$shared/constants/mutants';
import { isJackpot } from '$shared/domain/ducks';
import { toEggs } from '$shared/domain/amounts';

import Title from '$/components/common/Title';
import { MutariumContext, useMutarium } from '$/hooks/items/useMutariums';
import useMutantDetails from '$/hooks/mutant/useMutantDetailsV2';
import ContentBlock from '$/pages/DuckPage/components/ContentBlock';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useDiscountedPrice from '$/hooks/balances/useDiscountedPrice';

import SelectedButton from '../SelectButton/SelectButton';
import ShowMutarium from '../ShowMutarium';
import st from './listMutariums.module.scss';
import useMistletoe from '$/pages/AnimalPage/hooks/useMistletoe';
import useAuth from '$/hooks/useAuth';

const ListMutariums: FC = () => {
    const { nftId } = useParams<{ nftId: string }>();
    const { data } = useMutantDetails(nftId || '');
    const { t } = useTranslation('AnimalPage');
    const {
        userHasMutariums,
        mutariumColor: backgroundColor,
        mutariumColorLetter,
        changeMutariumColorLetter,
    } = useContext(MutariumContext);
    const { data: mutarium } = useMutarium();
    const { data: mutariumPrice } = useOracleStaticValue('mutariumFee');
    const { spentCoupons = 0, originalPrice = 0 } = useDiscountedPrice(mutariumPrice as integer | undefined);

    const { userAddress } = useAuth();
    const { data: isMistleToeStaked } = useMistletoe(userAddress);

    const totalPrice = isMistleToeStaked ? originalPrice * 0.9 : originalPrice;
    const discount = Math.min(spentCoupons, totalPrice);
    const mutariumPriceForUser = totalPrice - discount;

    const mutariumTranslationKey = (() => {
        if (mutariumPriceForUser <= 0 && discount > 0) {
            return 'farming_tab.mutarium.without_mutarium_text_full_discount';
        } else if (mutariumPriceForUser > 0 && discount <= 0) {
            return 'farming_tab.mutarium.without_mutarium_text_no_discount';
        } else {
            return 'farming_tab.mutarium.without_mutarium_text_with_discount';
        }
    })();

    const [availableMutarium, setAvailableMutarium] = useState<string[]>([]);
    const [selectedValue, setSelectedValue] = useState('');
    const rebirthMutariums = ['D', 'G'];

    if (!data?.name) throw Error('missing mutant');
    useEffect(() => {
        if (mutarium) {
            const listMutarium = Object.keys(mutarium).filter((key) => mutarium[key] > 0);
            setAvailableMutarium(listMutarium);
            const defaultMutariums = ['A', 'B', 'C', 'D', 'G'];
            if (listMutarium.length === 0 && isJackpot({ name: data.name || '' })) {
                setAvailableMutarium(defaultMutariums);
                setSelectedValue(defaultMutariums[0]);
                changeMutariumColorLetter(defaultMutariums[0]);
            } else if (listMutarium.length >= 1) {
                setSelectedValue(listMutarium[0]);
                changeMutariumColorLetter(listMutarium[0]);
            }
        }
    }, [mutarium, data.name, changeMutariumColorLetter]);

    const handleButtonClick = (value: string) => {
        setSelectedValue(value);
        changeMutariumColorLetter(value);
    };
    const mappedPerchItems = () =>
        availableMutarium.map((index) => {
            const mutariumColor = `#${MUTANT_COLORS[index]}`;
            return (
                <div key={index}>
                    <SelectedButton value={index} selectedValue={selectedValue} handleButtonClick={handleButtonClick}>
                        <div className={cn(st.perchImageContainer)} style={{ backgroundColor: mutariumColor }}>
                            <ShowMutarium mutariumColorLetter={index} />
                        </div>
                    </SelectedButton>
                </div>
            );
        });
    if (isJackpot({ name: data.name || '' })) {
        return (
            <ContentBlock className={st.perches}>
                <Title as="p" size="h2" className={cn(st.perchTitle)}>
                    {t('farming_tab.mutarium.with_mutarium_select')}
                </Title>
                <div className={st.listPerches}>{mappedPerchItems()}</div>
                <Title as="p" size="h2" className={cn(st.perchTitle, { [st.noPerchText]: !userHasMutariums })}>
                    {userHasMutariums
                        ? t('farming_tab.mutarium.with_mutarium_title')
                        : t('farming_tab.mutarium.without_mutarium_title')}
                </Title>
                {!userHasMutariums && (
                    <p>
                        {t(mutariumTranslationKey, {
                            eggValue: toEggs(mutariumPriceForUser as integer).toFixed(2),
                            vEggsValue: toEggs(discount as integer).toFixed(2),
                        })}
                    </p>
                )}
            </ContentBlock>
        );
    }

    return (
        <ContentBlock>
            <div className={st.perchImageContainer} style={{ backgroundColor }}>
                <ShowMutarium mutariumColorLetter={mutariumColorLetter} />
            </div>

            <Title as="p" size="h2" className={cn(st.perchTitle, { [st.noPerchText]: !userHasMutariums })}>
                {userHasMutariums
                    ? t('farming_tab.mutarium.with_mutarium_title')
                    : t('farming_tab.mutarium.without_mutarium_title')}
            </Title>

            {!userHasMutariums && !rebirthMutariums.includes(mutariumColorLetter) && (
                <p>
                    {t(mutariumTranslationKey, {
                        eggValue: toEggs(mutariumPriceForUser as integer).toFixed(2),
                        vEggsValue: toEggs(discount as integer).toFixed(2),
                    })}
                </p>
            )}
        </ContentBlock>
    );
};

export default ListMutariums;
