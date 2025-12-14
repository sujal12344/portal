import { useTranslation } from 'react-i18next';
import { AnimalCalls, AnimalType } from '$shared/types/animals';

import { useStakingItem, useStakingItemPrice } from '$/hooks/items/UseStakingItem';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showSuccessMessage } from '$/services/utils';
import showError from '$/utils/showError';

import { findFarmingFeeKey } from '$/pages/AnimalPage/config';
import accountBoosterService from '$/services/api/account-boosters';
import useAuth from '$/hooks/useAuth';
import { singularize } from '$shared/utils';
import useDiscountedPrice from '$/hooks/balances/useDiscountedPrice';

const useAnimalCardFarmingHandlers = (
    animalType: AnimalType,
    assetId: string,
    animalColor: string,
    animalName: string,
    refetch?: () => void,
): {
    handleSend: (selectedColor?: string) => Promise<void>;
    handleBuyAndSend: (selectedColor?: string) => Promise<void>;
    userHasStakingItems: boolean;
} => {
    const { t } = useTranslation(['AnimalPage', 'translations'], { nsMode: 'fallback' });
    const { data: price } = useOracleStaticValue(findFarmingFeeKey(animalType));
    const { discountedPrice = 0, originalPrice = 0 } = useDiscountedPrice(
        price as integer | undefined,
        animalType === AnimalType.TURTLES,
    );
    const { data: stakingItemPrice } = useStakingItemPrice(Number(price));
    const { authType, userAddress } = useAuth();
    const { data: extraFee } = useOracleStaticValue('extraFee');

    const { data: perches, isLoading: perchesLoading } = useStakingItem(animalType);

    // Check if it's a jackpot (color 'U' or generation 'J')
    const isJackpot = animalColor === 'U';

    const userHasStakingItems = perches && animalColor && !isJackpot ? (perches[animalColor] || 0) > 0 : false;

    const handleSend = useEffectiveCallback(async (selectedColor?: string) => {
        if (!assetId) {
            return;
        }

        // Normal flow - use selected color or animal color
        const colorToUse = selectedColor || animalColor;
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.stakeAnimalNFT,
                authType,
                assetId,
                extraFee,
                animalType,
                colorToUse,
            );

            await waitForTransaction();

            showSuccessMessage(t, 'farming_tab.sent_to_farming', { animalName });

            if (refetch) {
                refetch();
            }
        } catch (err) {
            showError(err, t);
        }
    });

    const handleBuyAndSend = useEffectiveCallback(async (selectedColor?: string) => {
        if (!assetId || stakingItemPrice == null) return;

        const colorToUse = selectedColor || animalColor;
        const isMistleToeStaked = await accountBoosterService.isUserStakedItem(userAddress, 'ART-XMISTL');

        const buyPrice =
            isMistleToeStaked && animalType !== AnimalType.TURTLES
                ? discountedPrice - originalPrice * 0.1
                : discountedPrice;
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.buyAnimalPerch,
                authType,
                colorToUse,
                buyPrice,
                extraFee,
                animalType,
            );
            await waitForTransaction();
            await handleSend();

            const stakeItem = AnimalCalls[animalType].stakeItem;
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

    return { handleSend, handleBuyAndSend, userHasStakingItems };
};

export default useAnimalCardFarmingHandlers;
