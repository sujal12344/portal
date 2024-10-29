import { FC, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath } from 'react-router';
import { useHistory } from 'react-router-dom';

import swal from '@sweetalert/with-react';

import { toEggs } from '$shared/domain/amounts';
import { AnimalType } from '$shared/types/animals';

import Button from '$/components/common/Button';
import { ROUTES } from '$/constants';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useRebirthPrice, { useRebirthSpentCoupons } from '$/hooks/prices/useRebirthPrice';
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

const TabRebirth: FC<DuckTabsProps> = ({ data }: DuckTabsProps) => {
    const history = useHistory();
    const { t } = useTranslation();
    const { authType } = useAuth();
    const isOwnedByCurrentAddress = useOwnedByCurrentAddress(data.owner);
    const rebirthPriceInt = useRebirthPrice();
    const rebirthSpentCoupunsInt = useRebirthSpentCoupons();
    const rebirthPrice = useMemo(() => toEggs(rebirthPriceInt), [rebirthPriceInt]);
    const rebirthSpentCoupuns = useMemo(() => toEggs(rebirthSpentCoupunsInt), [rebirthSpentCoupunsInt]);
    const { assetId } = data;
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
                0 as integer,
                extraFee as integer,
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
