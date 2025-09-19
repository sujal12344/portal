import { useTranslation } from 'react-i18next';
import { AnimalCalls, AnimalType } from '$shared/types/animals';

import { usePerches, usePerchPrice } from '$/hooks/items/UsePerches';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showSuccessMessage } from '$/services/utils';
import showError from '$/utils/showError';

import useAuth from '$/hooks/useAuth';
import { singularize } from '$shared/utils';

const useDuckCardFarmingHandlers = (
    assetId: string,
    duckColor: string,
    duckName: string,
    refetch?: () => void,
): { handleSend: () => void; handleBuyAndSend: () => void; userHasPerches: boolean } => {
    const { t } = useTranslation(['AnimalPage', 'PortfolioPage', 'translations'], { nsMode: 'fallback' });
    const { data: perchPriceInfo } = usePerchPrice();
    const { authType } = useAuth();
    const { data: extraFee } = useOracleStaticValue('extraFee');

    const { data: perches } = usePerches();
    const userHasPerches = perches && duckColor ? (perches[duckColor] || 0) > 0 : false;

    const handleSend = useEffectiveCallback(async () => {
        if (!assetId) {
            return;
        }
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.stakeNftFarming,
                authType,
                assetId,
                duckColor,
                false,
                false,
                extraFee,
            );

            await waitForTransaction();

            showSuccessMessage(t, 'farming_tab.sent_to_farming', { animalName: duckName });

            if (refetch) {
                refetch();
            }
        } catch (err) {
            showError(err, t);
        }
    });

    const handleBuyAndSend = useEffectiveCallback(async () => {
        if (perchPriceInfo?.perchPriceForUser == null) {
            return;
        }
        try {
            if (!assetId) {
                return;
            }
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.buyPerch,
                authType,
                duckColor,
                perchPriceInfo.perchPriceForUser as integer,
                extraFee,
            );
            await waitForTransaction();

            await handleSend();

            const stakeItem = AnimalCalls[AnimalType.DUCKS].stakeItem;
            showSuccessMessage(t, 'farming_tab.stakeItem_bought', {
                stakeItem: t(`stake_items.${singularize(stakeItem, true)}`, { ns: 'translations' }).toLowerCase(),
            });

            if (refetch) {
                refetch();
            }
        } catch (err) {
            showError(err, t);
        }
    });

    return { handleSend, handleBuyAndSend, userHasPerches };
};

export default useDuckCardFarmingHandlers;
