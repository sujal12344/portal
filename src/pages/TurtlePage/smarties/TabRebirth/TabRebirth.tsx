import { FC, useMemo } from 'react';
import { generatePath } from 'react-router';
import { useHistory, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import swal from '@sweetalert/with-react';

import { toEggs } from '$shared/domain/amounts';

import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { ROUTES } from '$/constants';
import { useTurtleDetails } from '$/hooks/turtle';
import { authService } from '$/services/authentication';
import transactionService from '$/services/api/transaction';
import Button from '$/components/common/Button';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useTurtleRebirthPrice from '$/hooks/prices/useTurtleRebirth';
import { showErrorMessage } from '$/services/utils';

import Header from '../../components/Header';
import LockedIfBusy from '../../components/LockedIfBusy';
import RebirthOutcomes from '../RebirthOutcomes/RebirthOutcomes';
import { useOwnedByCurrentAddress } from '../../hooks';
import st from './TabRebirth.module.scss';

const TabRebirth: FC = () => {
    const history = useHistory();
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation();
    const { authType } = useAuth();
    const isOwnedByCurrentAddress = useOwnedByCurrentAddress();

    const { discountedPrice, spentCoupons } = useTurtleRebirthPrice();
    const rebirthSpentCoupuns = toEggs(spentCoupons);
    const rebirthPrice = useMemo(() => toEggs(discountedPrice), [discountedPrice]);
    const { data: { assetId } = {} } = useTurtleDetails(nftId);
    const { data: spicePrice } = useOracleStaticValue('turtleSpiceRebirthPrice');
    const { data: wavesPrice } = useOracleStaticValue('turtleWavesRebirthPrice');
    const showWavesPrice = (wavesPrice || 0) / 100000000;
    const showSpicePrice = (spicePrice || 0) / 100000000;
    const showEggPrice = discountedPrice / 1000000;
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
                            ? t('turtlepage.rebirth_tab.btn_free_text', {
                                  showEggPrice,
                                  showWavesPrice,
                                  showSpicePrice,
                              })
                            : t('turtlepage.rebirth_tab.btn_text', { showEggPrice, showWavesPrice, showSpicePrice }),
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
                authService.initTurtleRebirth,
                authType,
                assetId,
                wavesPrice,
                spicePrice,
                discountedPrice,
            );

            await waitForTransaction();
            swal.close();
            history.replace(generatePath(ROUTES.REBIRTH_TURTLE, { nftId: assetId }));
        } catch (e: any) {
            swal.close();
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    });

    return (
        <>
            <Header title={t('turtlepage.rebirth_tab.title')} className={st.title} />

            <p className={st.text}>{t('turtlepage.rebirth_tab.text')}</p>

            <RebirthOutcomes />
            <div className={st.burnBtn}>
                {isOwnedByCurrentAddress && (
                    <LockedIfBusy>
                        <Button fluid size="medium" onClick={handleReborn}>
                            {rebirthPrice === 0
                                ? t('turtlepage.rebirth_tab.btn_free_text', {
                                      rebirthPrice,
                                      rebirthSpentCoupuns,
                                      showWavesPrice,
                                      showSpicePrice,
                                  })
                                : t('turtlepage.rebirth_tab.btn_text', {
                                      rebirthPrice,
                                      rebirthSpentCoupuns,
                                      showWavesPrice,
                                      showSpicePrice,
                                  })}
                        </Button>
                    </LockedIfBusy>
                )}
            </div>
        </>
    );
};

export default TabRebirth;
