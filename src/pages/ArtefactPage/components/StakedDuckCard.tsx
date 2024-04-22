import React from 'react';
import { useTranslation } from 'react-i18next';

import type { IArtefact, IDuckDetails } from '$shared/types';

import { Duck } from '$/components/Cards';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useAuth from '$/hooks/useAuth';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import { duckHouseQueryCacheKey } from '$/hooks/items/useDuckHouseDucks';
import { ducksForDuckhouseQueryKey } from '$/hooks/duck/useDucksForDuckhouse';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';

interface Props {
    duckHouse: IArtefact;
    duck: IDuckDetails;
}
const StakedDuckCard = ({ duckHouse, duck }: Props): JSX.Element => {
    const { t } = useTranslation();
    const { authType, userAddress } = useAuth();
    const invalidateQueryCache = useInvalidateQueryCache(
        ducksForDuckhouseQueryKey(userAddress),
        duckHouseQueryCacheKey(duckHouse.assetId),
    );
    const isCurrentUsersItem = duckHouse.owner === userAddress;
    const isDisabled = !isCurrentUsersItem;
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const unstakeDuck = useEffectiveCallback(async () => {
        if (isDisabled) {
            return;
        }

        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                duckHouse.isLegacyStaked ? authService.unstakeLegacyDuckFromHouse : authService.unstakeDuckFromHouse,
                authType,
                duckHouse.type,
                duck.assetId,
                extraFee,
            );
            await waitForTransaction();
            await invalidateQueryCache();
            showSuccessMessage(t, 'Unstaked successfully!');
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    });

    return (
        <Duck
            key={duck.assetId}
            buttonText={t('artefact.duck.remove')}
            params={duck}
            onClick={unstakeDuck}
            isAuth={isCurrentUsersItem}
            disabled={isDisabled}
            withoutAuth
            withoutExtra
        />
    );
};

export default StakedDuckCard;
