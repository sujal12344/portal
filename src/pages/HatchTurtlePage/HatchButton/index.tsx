import React, { FC, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { toEggs } from '$shared/domain/amounts';
import { int } from '$shared/utils';

import { showErrorMessage } from '$/services/utils';
import { authService } from '$/services/authentication';
import transactionService from '$/services/api/transaction';
import useAuth from '$/hooks/useAuth';
import { couponsQueryKey } from '$/hooks/balances/useCoupons';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import useDuckHatchPrice, { duckHatchPriceQueryKey } from '$/hooks/prices/useDuckHatchPrice';
import Button from '$/components/common/Button';

import { getConfirmHatchingModalOptions } from './config';
import st from '../HatchTurtlePage.module.scss';

interface Props {
    updatePageData: () => void;
}

// TODO: turtles
const HatchButton: FC<Props> = ({ updatePageData }) => {
    const { t } = useTranslation();
    const { userAddress, authType } = useAuth();
    const { discountedPrice } = useDuckHatchPrice();
    const duckHatchPrice = discountedPrice || int(0);
    const invalidateQueryCache = useInvalidateQueryCache(duckHatchPriceQueryKey(), couponsQueryKey(userAddress));
    const swalOptions = useMemo(() => getConfirmHatchingModalOptions(t, duckHatchPrice), [duckHatchPrice, t]);

    const confirmHatch = useEffectiveCallback(async (isConfirm, swal) => {
        if (isConfirm && typeof duckHatchPrice === 'number') {
            try {
                // duck price is with 2 decimals
                const { waitForTransaction } = await transactionService.invokeAuthService(
                    authService.startHatching,
                    authType,
                    duckHatchPrice,
                );
                await waitForTransaction();

                await invalidateQueryCache();
                updatePageData();

                swal(
                    t('incubator.hatching.hatching_started_title'),
                    t('incubator.hatching.hatching_started_text'),
                    'success',
                );
            } catch (e) {
                showErrorMessage(t, (e as Error).message.toString());
                // eslint-disable-next-line no-console
                console.error(e);
                swal(t('common.smth_went_wrong'), t('incubator.hatching.hatching_canceled_text'), 'error');
            }
        } else {
            swal(
                t('incubator.hatching.hatching_canceled_title'),
                t('incubator.hatching.hatching_canceled_text'),
                'error',
            );
        }
    });

    return (
        <Button
            asSwal
            swalOptions={swalOptions}
            swalCallback={confirmHatch}
            fluid
            className={st.button}
            color="yellow"
            size="biggest"
        >
            {t('hatch_duck.buttons.hatch')} {duckHatchPrice ? `${toEggs(duckHatchPrice).toFixed(2)} EGG` : 'free'}
        </Button>
    );
};

export default HatchButton;
