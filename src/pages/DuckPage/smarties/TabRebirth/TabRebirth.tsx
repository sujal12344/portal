import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath } from 'react-router';
import { useNavigate } from 'react-router-dom';

import Swal from 'sweetalert2';

import { toEggs } from '$shared/domain/amounts';
import { AnimalType } from '$shared/types/animals';

import Button from '$/components/common/Button';
import { ROUTES } from '$/constants';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage } from '$/services/utils';

import Header from '../../components/Header';
import LockedIfBusy from '../../components/LockedIfBusy';
import { DuckTabsProps } from '../../config';
import { useOwnedByCurrentAddress } from '../../hooks';
import RebirthOutcomes from '../RebirthOutcomes';
import st from './TabRebirth.module.scss';
import useDiscountedPrice from '$/hooks/balances/useDiscountedPrice';
import { findRebirthFeeKey } from '$/pages/AnimalPage/config';

const TabRebirth: FC<DuckTabsProps> = ({ data }: DuckTabsProps) => {
    const navigate = useNavigate();
    const { t } = useTranslation(['AnimalPage', 'CommonPage'], { nsMode: 'fallback' });
    const { authType } = useAuth();
    const { data: duckRebirthPrice } = useOracleStaticValue('duckRebirthAmount');
    const isOwnedByCurrentAddress = useOwnedByCurrentAddress(data.owner);
    const { discountedPrice = 0 } = useDiscountedPrice(duckRebirthPrice, true);
    const { assetId } = data;
    const { data: secondRebirthPrice = 0 } = useOracleStaticValue(findRebirthFeeKey(AnimalType.DUCKS, 2));
    const { data: thirdRebirthPrice = 0 } = useOracleStaticValue(findRebirthFeeKey(AnimalType.DUCKS, 3));
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const rebirthPrice = toEggs(discountedPrice);
    const rebirthSpentCoupons = toEggs((duckRebirthPrice as integer) - discountedPrice); // vEGG(discounted price) = total(DuckRebirthPrice) - payablePrice //for eg. if user have 0.01 vEGG and total rebirthPrice is 0.5 EGG then user need to pay (0.5-0.01)=0.49 EGG

    const rebirthButtonTextParams = {
        rebirthPrice,
        rebirthSpentCoupons,
    };

    const rebirthButtonText =
        rebirthSpentCoupons === 0
            ? t('rebirth_tab.buttons.duck.btn_text_full_price', rebirthButtonTextParams)
            : t('rebirth_tab.buttons.duck.btn_text', rebirthButtonTextParams);

    const handleReborn = useEffectiveCallback(async () => {
        if (!assetId) {
            return;
        }
        const confirmed = await Swal.fire({
            title: t('main_tab.actions.are_you_sure'),
            icon: 'warning',
            confirmButtonText: rebirthButtonText,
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
                discountedPrice,
                secondRebirthPrice as integer,
                thirdRebirthPrice as integer,
                extraFee as integer,
                AnimalType.DUCKS,
            );

            await waitForTransaction();
            Swal.close();
            navigate(generatePath(ROUTES.REBIRTH_DUCK, { nftId: assetId }));
        } catch (e) {
            Swal.close();
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    });

    return (
        <>
            <Header title={t('rebirth_tab.title')} className={st.title} />

            <p className={st.text}>{t('rebirth_tab.text')}</p>

            <RebirthOutcomes />
            <div className={st.burnBtn}>
                {isOwnedByCurrentAddress && (
                    <LockedIfBusy data={data}>
                        <Button fluid size="medium" onClick={handleReborn}>
                            {rebirthButtonText}
                        </Button>
                    </LockedIfBusy>
                )}
            </div>
        </>
    );
};

export default TabRebirth;
