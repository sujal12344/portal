import { useContext } from 'react';
import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import { AnimalCalls, AnimalType } from '$shared/types/animals';

import { ROUTES } from '$/constants';
import { useAnimalDetailsV2 } from '$/hooks/animals';
import { StakingItemContext, useStakingItemPrice } from '$/hooks/items/UseStakingItem';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showSuccessMessage } from '$/services/utils';
import { ETurtleTabs } from '$/types/turtle';
import getUrl from '$/utils/getUrl';
import showError from '$/utils/showError';

import { findFarmingFeeKey } from '../../config';
import accountBoosterService from '$/services/api/account-boosters';
import useAuth from '$/hooks/useAuth';
import { singularize } from '$shared/utils';
import useDiscountedPrice from '$/hooks/balances/useDiscountedPrice';

const useFarmingHandlers = (animalType: AnimalType): { handleSend: () => void; handleBuyAndSend: () => void } => {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation(['AnimalPage', 'translations'], { nsMode: 'fallback' });
    const { data, data: { assetId, name } = {} } = useAnimalDetailsV2(nftId || '', animalType);
    const { data: price } = useOracleStaticValue(findFarmingFeeKey(animalType));
    const { discountedPrice = 0, originalPrice = 0 } = useDiscountedPrice(
        price as integer | undefined,
        animalType === AnimalType.TURTLES,
    );
    const { data: stakingItemPrice } = useStakingItemPrice(Number(price));
    const { stakingItemColorLetter } = useContext(StakingItemContext);
    const { authType, userAddress } = useAuth();
    const { data: extraFee } = useOracleStaticValue('extraFee');

    const handleSend = useEffectiveCallback(async () => {
        if (!data) {
            return;
        }
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.stakeAnimalNFT,
                authType,
                assetId,
                extraFee,
                animalType,
                stakingItemColorLetter,
            );

            await waitForTransaction();
            await queryClient.invalidateQueries({ queryKey: [`${animalType.toLowerCase()}-details`, nftId] });

            navigate(getUrl(ROUTES[animalType], { nftId, tab: ETurtleTabs.MAIN }));

            showSuccessMessage(t, 'farming_tab.sent_to_farming', { animalName: name });
        } catch (err) {
            showError(err, t);
        }
    });

    const handleBuyAndSend = useEffectiveCallback(async () => {
        if (stakingItemPrice == null) {
            return;
        }
        const isMistleToeStaked = await accountBoosterService.isUserStakedItem(userAddress, 'ART-XMISTL');

        const buyPrice =
            isMistleToeStaked && animalType !== AnimalType.TURTLES
                ? discountedPrice - originalPrice * 0.1
                : discountedPrice;
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.buyAnimalPerch,
                authType,
                stakingItemColorLetter,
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
        } catch (err) {
            showError(err, t);
        }
    });

    return { handleSend, handleBuyAndSend };
};

export default useFarmingHandlers;
