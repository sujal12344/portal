import { useTranslation } from 'react-i18next';

import type { ArtefactType, IArtefact } from '$shared/types';

import { ducksForDuckhouseQueryKey } from '$/hooks/duck/useDucksForDuckhouse';
import { duckHouseQueryCacheKey } from '$/hooks/items/useDuckHouseDucks';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import DuckV2 from '$/components/Cards/DuckV2';
import { IDuckDetailsLocked } from '$shared/types/ducks';
import { IArtefactV2 } from '$shared/types/items';

interface Props {
    duckHouse: IArtefactV2;
    duck: IDuckDetailsLocked;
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
                authService.unstakeDuckFromHouse,
                authType,
                duckHouse.name,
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
        <DuckV2
            key={duck.assetId}
            buttonText={t('artefact.duck.remove')}
            params={duck}
            onClick={unstakeDuck}
            isAuth={isCurrentUsersItem}
            disabled={isDisabled}
            withoutAuth
        />
    );
};

export default StakedDuckCard;
