import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath } from 'react-router';
import { useNavigate, useParams } from 'react-router-dom';

import { AnimalType } from '$shared/types/animals';

import Button from '$/components/common/Button';
import { ROUTES } from '$/constants';
import { useAnimalDetailsV2 } from '$/hooks/animals';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage } from '$/services/utils';

import useDiscountedPrice from '$/hooks/balances/useDiscountedPrice';
import { toEggs } from '$shared/domain/amounts';
import Swal from 'sweetalert2';
import Header from '../../components/Header';
import LockedIfBusy from '../../components/LockedIfBusy';
import { findRebirthFeeKey, selectRebirthButtonText } from '../../config';
import { useOwnedByCurrentAddress } from '../../hooks';
import RebirthOutcomes from '../RebirthOutcomes/RebirthOutcomes';
import st from './TabRebirth.module.scss';

type TabRebirthProps = {
    animal: AnimalType;
};

const TabRebirth: FC<TabRebirthProps> = ({ animal }: { animal: AnimalType }) => {
    const navigate = useNavigate();
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation(['AnimalPage', 'CommonPage'], { nsMode: 'fallback' });
    const { authType } = useAuth();
    const isOwnedByCurrentAddress = useOwnedByCurrentAddress(animal);
    const { data: { assetId } = {} } = useAnimalDetailsV2(nftId || '', animal);

    const { data: extraFee } = useOracleStaticValue('extraFee');

    const { data: firstRebirthPrice } = useOracleStaticValue(findRebirthFeeKey(animal));
    const { data: secondRebirthPrice = 0 } = useOracleStaticValue(findRebirthFeeKey(animal, 2));
    const { data: thirdRebirthPrice = 0 } = useOracleStaticValue(findRebirthFeeKey(animal, 3));
    const { discountedPrice, spentCoupons } = useDiscountedPrice(thirdRebirthPrice as integer);
    const showWavesPrice = ((firstRebirthPrice as integer) || 0) / 1e8;

    const rebirthButtonText = `rebirth_tab.buttons.${selectRebirthButtonText(animal, { discountedPrice, spentCoupons })}`;
    const rebirthButtonParams = {
        showWavesPrice,
        rebirthPrice: toEggs(firstRebirthPrice as integer),
        showSpicePrice: toEggs(secondRebirthPrice as integer),
        rebirthSpentCoupons: toEggs(spentCoupons),
    };

    // if rebirth uses EGG, then can we use coupon for discount, else not
    // currently only Turtles use EGG(Expecting Ducks since, for Ducks we have separate page)
    if (animal === AnimalType.TURTLES) {
        rebirthButtonParams['rebirthPrice'] = toEggs(discountedPrice);
        rebirthButtonParams['rebirthSpentCoupons'] = toEggs(spentCoupons);
    }

    const handleReborn = useEffectiveCallback(async () => {
        if (!assetId) {
            return;
        }
        const confirmed = await Swal.fire({
            title: t('main_tab.actions.are_you_sure'),
            icon: 'warning',
            confirmButtonText: t(rebirthButtonText, rebirthButtonParams),
            showCancelButton: true,
            cancelButtonText: t('common.cancel'),
            customClass: {
                cancelButton: 'bg-danger',
            },
        });

        if (!confirmed.isConfirmed) {
            Swal.close();
            return;
        }

        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.initRebirth,
                authType,
                assetId,
                firstRebirthPrice as integer,
                secondRebirthPrice as integer,
                discountedPrice as integer,
                extraFee as integer,
                animal,
            );

            await waitForTransaction();
            Swal.close();
            navigate(generatePath(ROUTES[`REBIRTH_${animal}`], { nftId: assetId }));
        } catch (e) {
            Swal.close();
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    });

    return (
        <>
            <Header title={t('rebirth_tab.title')} className={st.title} />

            <p className={st.text}>{t('rebirth_tab.text')}</p>

            <RebirthOutcomes animal={animal} />
            <div className={st.burnBtn}>
                {isOwnedByCurrentAddress && (
                    <LockedIfBusy animalType={animal}>
                        <Button fluid size="medium" onClick={handleReborn}>
                            {t(rebirthButtonText, rebirthButtonParams)}
                        </Button>
                    </LockedIfBusy>
                )}
            </div>
        </>
    );
};

export default TabRebirth;

// first price:      secondPrice:       extraFee:       finalConstant;
// Ducks: null;       null;             waves
// Turtles: Waves;    SPICE;            waves
// Canines: Waves;    null              null
// Felines: PETE      null              waves
