import { FC, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath } from 'react-router';
import { useHistory, useParams } from 'react-router-dom';

import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

import { toEggs } from '$shared/domain/amounts';
import { AnimalType } from '$shared/types/animals';

import Button from '$/components/common/Button';
import { ROUTES } from '$/constants';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useTurtleRebirthPrice, { useTurtleRebirthSpentCoupons } from '$/hooks/prices/useTurtleRebirth';
import { useTurtleDetailsV2 } from '$/hooks/turtle';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage } from '$/services/utils';
import { fixFloat } from '$/utils/formatNumber';
import RebirthOutcomes from '$/pages/AnimalPage/smarties/RebirthOutcomes';

import Header from '../../components/Header';
import LockedIfBusy from '../../components/LockedIfBusy';
import { useOwnedByCurrentAddress } from '../../hooks';
import st from './TabRebirth.module.scss';

const TabRebirth: FC = () => {
    const history = useHistory();
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation();
    const { authType } = useAuth();
    const isOwnedByCurrentAddress = useOwnedByCurrentAddress();
    const rebirthPriceInt = useTurtleRebirthPrice();
    const rebirthSpentCoupunsInt = useTurtleRebirthSpentCoupons();
    const rebirthPrice = useMemo(() => toEggs(rebirthPriceInt), [rebirthPriceInt]);
    const rebirthSpentCoupuns = useMemo(() => toEggs(rebirthSpentCoupunsInt), [rebirthSpentCoupunsInt]);
    const { data: { assetId } = {} } = useTurtleDetailsV2(nftId);
    const { data: spicePrice } = useOracleStaticValue('turtleSpiceRebirthPrice');
    const { data: wavesPrice } = useOracleStaticValue('turtleWavesRebirthPrice');
    const showWavesPrice = (wavesPrice || 0) / 100000000;
    const showSpicePrice = (spicePrice || 0) / 100000000;
    const showEggPrice = rebirthPriceInt / 1000000;
    const handleReborn = useEffectiveCallback(async () => {
        if (!assetId) {
            return;
        }
        const swal = withReactContent(Swal);
        const confirmed = await swal.fire({
            title: t('common.are_you_sure'),
            icon: 'info',
            showCancelButton: true,
            confirmButtonText:
                rebirthPrice === 0
                    ? t('turtlepage.rebirth_tab.btn_free_text', {
                          showEggPrice,
                          showWavesPrice,
                          showSpicePrice,
                          rebirthSpentCoupuns,
                      })
                    : t('turtlepage.rebirth_tab.btn_text', {
                          showEggPrice,
                          showWavesPrice,
                          showSpicePrice,
                          rebirthSpentCoupuns,
                      }),
            cancelButtonText: t('common.cancel'),
        });

        if (!confirmed.isConfirmed) {
            swal.close();
            return;
        }

        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.initTurtleRebirth,
                authType,
                assetId,
                wavesPrice,
                spicePrice,
                rebirthPriceInt,
            );

            await waitForTransaction();
            swal.close();
            history.replace(generatePath(ROUTES.REBIRTH_TURTLE, { nftId: assetId }));
        } catch (e) {
            swal.close();
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    });

    return (
        <>
            <Header title={t('turtlepage.rebirth_tab.title')} className={st.title} />

            <p className={st.text}>{t('turtlepage.rebirth_tab.text')}</p>

            <RebirthOutcomes animal={AnimalType.TURTLES} />
            <div className={st.burnBtn}>
                {isOwnedByCurrentAddress && (
                    <LockedIfBusy>
                        <Button fluid size="medium" onClick={handleReborn}>
                            {rebirthPrice === 0
                                ? t('turtlepage.rebirth_tab.btn_free_text', {
                                      rebirthPrice: fixFloat(rebirthPrice, { maxDecimals: 4 }),
                                      showWavesPrice,
                                      showSpicePrice,
                                      rebirthSpentCoupuns: fixFloat(rebirthSpentCoupuns, { maxDecimals: 4 }),
                                  })
                                : t('turtlepage.rebirth_tab.btn_text', {
                                      rebirthPrice: fixFloat(rebirthPrice, { maxDecimals: 4 }),
                                      showWavesPrice,
                                      showSpicePrice,
                                      rebirthSpentCoupuns: fixFloat(rebirthSpentCoupuns, { maxDecimals: 4 }),
                                  })}
                        </Button>
                    </LockedIfBusy>
                )}
            </div>
        </>
    );
};

export default TabRebirth;
