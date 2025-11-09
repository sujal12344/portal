import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';

import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

import useAuth from '$/hooks/useAuth';
import { useRouteParams } from '$/hooks/react-router';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import showError from '$/utils/showError';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import { useQueryClient } from '@tanstack/react-query';

const useMantleHandlers = () => {
    const { t } = useTranslation('AnimalPage');
    const { nftId } = useRouteParams();
    const { authType } = useAuth();
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const [isMantleSelectorOpen, setIsMantleSelectorOpen] = useState(false);
    const queryClient = useQueryClient();

    const handleWearMantle = useCallback(
        async (mantleId: string) => {
            if (!authType || !nftId || !extraFee) {
                const swal = withReactContent(Swal);
                swal.fire({
                    title: t('common.error'),
                    text: t('common.authentication_required'),
                    icon: 'error',
                });
                return;
            }

            try {
                const { waitForTransaction } = await transactionService.invokeAuthService(
                    authService.wearMantle,
                    authType,
                    nftId,
                    mantleId,
                    extraFee,
                );

                const swal = withReactContent(Swal);
                await swal.fire({
                    title: t('vegg_farming_tab.mantle_boost.success.title'),
                    text: t('vegg_farming_tab.mantle_boost.success.message', { mantleId }),
                    icon: 'success',
                    didOpen: () => {
                        const title = document.querySelector('.swal2-title');
                        if (title) {
                            (title as HTMLElement).style.textAlign = 'center';
                        }
                    },
                });

                await waitForTransaction();

                //invalidate all queries to reflect the mantle change
                await queryClient.invalidateQueries();

                setTimeout(() => {
                    window.location.reload();
                }, 1000);
            } catch (error) {
                console.error('Error wearing mantle:', error);
                showError(error, t);
            }
        },
        [authType, nftId, t, extraFee, queryClient],
    );

    const handleOpenMantleSelector = useCallback(() => {
        setIsMantleSelectorOpen(true);
    }, []);

    const handleCloseMantleSelector = useCallback(() => {
        setIsMantleSelectorOpen(false);
    }, []);

    const handleSelectMantle = useCallback(
        (mantleId: string) => {
            handleWearMantle(mantleId);
        },
        [handleWearMantle],
    );

    return {
        handleWearMantle,
        handleOpenMantleSelector,
        handleCloseMantleSelector,
        handleSelectMantle,
        isMantleSelectorOpen,
    };
};

export default useMantleHandlers;
