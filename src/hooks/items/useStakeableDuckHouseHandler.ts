import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import type { IArtefact } from '$shared/types';

import transactionService from '$/services/api/transaction';
import artefactService from '$/services/api/artefact';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';

import useEffectiveCallback from '../useEffectiveCallback';
import useInvalidateQueryCache from '../useInvalidateQueryCache';
import { artefactQueryKey } from './useArtefact';
import { userWavesBalanceQueryKey } from '../balances/useBalance';
import useAuth from '../useAuth';
import useOracleStaticValue from '../oracle/useOracleStaticValue';

const useStakeableDuckHouseHandler = ({
    assetId,
    type,
    isStaked,
    isLegacyStaked,
}: IArtefact): (() => Promise<void>) => {
    const { t } = useTranslation();
    const { authType, userAddress } = useAuth();
    const invalidateQueryCache = useInvalidateQueryCache(
        artefactQueryKey(assetId),
        userWavesBalanceQueryKey(userAddress),
    );
    const { data: extraFee } = useOracleStaticValue('extraFee');

    const isContainable = useMemo(() => artefactService.isContainable(type), [type]);

    const activate = useEffectiveCallback(async () => {
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.stakeDuckHouse,
                authType,
                type,
                assetId,
                extraFee,
            );
            await waitForTransaction();
            await invalidateQueryCache();
            showSuccessMessage(t, 'Staked successfully!');
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    });

    const deactivate = useEffectiveCallback(async () => {
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                isLegacyStaked ? authService.unstakeLegacyDuckHouse : authService.unstakeDuckHouse,
                authType,
                type,
                assetId,
                extraFee,
            );
            await waitForTransaction();
            await invalidateQueryCache();
            showSuccessMessage(t, 'Unstaked successfully!');
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    });

    return useMemo(() => {
        if (!isContainable) {
            return Promise.resolve;
        }

        return isStaked ? deactivate : activate;
    }, [isContainable, isStaked, deactivate, activate]);
};

export default useStakeableDuckHouseHandler;
