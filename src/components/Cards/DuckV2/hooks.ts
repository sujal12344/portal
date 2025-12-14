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
): {
    handleSend: (selectedColor?: string) => Promise<void>;
    handleBuyAndSend: (selectedColor?: string) => Promise<void>;
    userHasPerches: boolean;
} => {
    const { t } = useTranslation(['AnimalPage', 'PortfolioPage', 'translations'], { nsMode: 'fallback' });
    const { data: perchPriceInfo } = usePerchPrice();
    const { authType } = useAuth();
    const { data: extraFee } = useOracleStaticValue('extraFee');

    const { data: perches } = usePerches();
    const isJackpot = duckColor === 'U';
    const userHasPerches = perches && duckColor && !isJackpot ? (perches[duckColor] || 0) > 0 : false;

    const handleSend = useEffectiveCallback(async (selectedColor?: string) => {
        if (!assetId) {
            return;
        }

        const colorToUse = selectedColor || duckColor;

        // console.log(
        //     '🚀 handleSend (Duck) called with selectedColor:',
        //     selectedColor,
        //     'duckColor:',
        //     duckColor,
        //     'using:',
        //     colorToUse,
        // );

        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.stakeNftFarming,
                authType,
                assetId,
                colorToUse,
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

    const handleBuyAndSend = useEffectiveCallback(async (selectedColor?: string) => {
        if (perchPriceInfo?.perchPriceForUser == null) {
            return;
        }

        const colorToUse = selectedColor || duckColor;

        // console.log(
        //     '💳 handleBuyAndSend (Duck) called with selectedColor:',
        //     selectedColor,
        //     'duckColor:',
        //     duckColor,
        //     'using:',
        //     colorToUse,
        // );

        try {
            if (!assetId) {
                return;
            }
            // console.log(`🛒 Buying perch with color: ${colorToUse}`);
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.buyPerch,
                authType,
                colorToUse,
                perchPriceInfo.perchPriceForUser as integer,
                extraFee,
            );
            await waitForTransaction();
            // console.log(`✅ Perch bought, now sending with color: ${colorToUse}`);

            await handleSend(colorToUse);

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
