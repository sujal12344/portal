import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';

import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

import useAuth from '$/hooks/useAuth';
import { useRouteParams } from '$/hooks/react-router';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import showError from '$/utils/showError';

const TRANSACTION_FEE = 500000; // 0.005 WAVES

const useMantleHandlers = () => {
    const { t } = useTranslation('AnimalPage');
    const { nftId } = useRouteParams();
    const { authType } = useAuth();
    const [isMantleSelectorOpen, setIsMantleSelectorOpen] = useState(false);

    const handleWearMantle = useCallback(
        async (mantleId: string) => {
            if (!authType || !nftId) {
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
                    (authService as any).wearMantle,
                    authType,
                    nftId,
                    mantleId,
                    TRANSACTION_FEE,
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

                setTimeout(() => {
                    window.location.reload();
                }, 3000);
            } catch (error) {
                console.error('Error wearing mantle:', error);
                showError(error, t);
            }
        },
        [authType, nftId, t],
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
