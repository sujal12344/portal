import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import type { IArtefactV2 } from '$shared/types';

import artefactService from '$/services/api/artefact';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';

import { userWavesBalanceQueryKey } from '../balances/useBalance';
import useOracleStaticValue from '../oracle/useOracleStaticValue';
import useAuth from '../useAuth';
import useEffectiveCallback from '../useEffectiveCallback';
import useInvalidateQueryCache from '../useInvalidateQueryCache';
import { artefactQueryKey } from './useArtefact';

const useStakeableDuckHouseHandler = (artefact: IArtefactV2, isStaked: boolean): (() => Promise<void>) => {
    const { assetId, name } = artefact;
    const { t } = useTranslation();
    const { authType, userAddress } = useAuth();
    const invalidateQueryCache = useInvalidateQueryCache(
        artefactQueryKey(assetId),
        userWavesBalanceQueryKey(userAddress),
    );
    const { data: extraFee } = useOracleStaticValue('extraFee');

    const isContainable = useMemo(() => artefactService.isContainable(name), [name]);

    const activate = useEffectiveCallback(async () => {
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.stakeDuckHouse,
                authType,
                name,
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
                authService.unstakeDuckHouse,
                authType,
                name,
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
