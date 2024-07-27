import { FC, useMemo } from 'react';
import { generatePath } from 'react-router';
import { useHistory, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import swal from '@sweetalert/with-react';

import { toEggs } from '$shared/domain/amounts';
import { AnimalType } from '$shared/types/animals';

import useAuth from '$/hooks/useAuth';
import { useDuckDetails } from '$/hooks/duck';
import useRebirthPrice, { useRebirthSpentCoupons } from '$/hooks/prices/useRebirthPrice';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { ROUTES } from '$/constants';
import { authService } from '$/services/authentication';
import transactionService from '$/services/api/transaction';
import Button from '$/components/common/Button';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import { showErrorMessage } from '$/services/utils';

import Header from '../../components/Header';
import LockedIfBusy from '../../components/LockedIfBusy';
import RebirthOutcomes from '../RebirthOutcomes';
import { useOwnedByCurrentAddress } from '../../hooks';
import st from './TabRebirth.module.scss';

const TabRebirth: FC = () => {
    const history = useHistory();
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation();
    const { authType } = useAuth();
    const isOwnedByCurrentAddress = useOwnedByCurrentAddress();
    const rebirthPriceInt = useRebirthPrice();
    const rebirthSpentCoupunsInt = useRebirthSpentCoupons();
    const rebirthPrice = useMemo(() => toEggs(rebirthPriceInt), [rebirthPriceInt]);
    const rebirthSpentCoupuns = useMemo(() => toEggs(rebirthSpentCoupunsInt), [rebirthSpentCoupunsInt]);
    const { data: { assetId } = {} } = useDuckDetails(nftId);
    const { data: extraFee } = useOracleStaticValue('extraFee');

    const handleReborn = useEffectiveCallback(async () => {
        if (!assetId) {
            return;
        }
        const confirmed = await swal({
            title: t('common.are_you_sure'),
            type: 'info',
            icon: 'info',
            buttons: {
                confirm: {
                    text:
                        rebirthPrice === 0
                            ? t('duckpage.rebirth_tab.btn_free_text', { rebirthSpentCoupuns })
                            : t('duckpage.rebirth_tab.btn_text', { rebirthPrice, rebirthSpentCoupuns }),
                    value: true,
                    visible: true,
                    className: 'bg-success',
                    closeModal: false,
                },
                cancel: {
                    text: t('common.cancel'),
                    value: null,
                    visible: true,
                    closeModal: true,
                },
            },
        });

        if (!confirmed) {
            swal.close();
            return;
        }
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.initRebirth,
                authType,
                assetId,
                rebirthPriceInt,
                extraFee,
                AnimalType.DUCKS,
            );

            await waitForTransaction();
            swal.close();
            history.replace(generatePath(ROUTES.REBIRTH, { nftId: assetId }));
        } catch (e) {
            swal.close();
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    });

    return (
        <>
            <Header title={t('duckpage.rebirth_tab.title')} className={st.title} />

            <p className={st.text}>{t('duckpage.rebirth_tab.text')}</p>

            <RebirthOutcomes />
            <div className={st.burnBtn}>
                {isOwnedByCurrentAddress && (
                    <LockedIfBusy>
                        <Button fluid size="medium" onClick={handleReborn}>
                            {rebirthPrice === 0
                                ? t('duckpage.rebirth_tab.btn_free_text', { rebirthSpentCoupuns })
                                : t('duckpage.rebirth_tab.btn_text', { rebirthPrice, rebirthSpentCoupuns })}
                        </Button>
                    </LockedIfBusy>
                )}
            </div>
        </>
    );
};

export default TabRebirth;
