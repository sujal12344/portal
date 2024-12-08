import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';

import { AnimalType } from '$shared/types/animals';

import { marketplaceOffersQueryKey, myBidsQueryKey } from '$/hooks/marketplace';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import showError from '$/utils/showError';

type InstantBuyParams = {
    auctionId: auctionId;
    assetId: assetId;
    instantPrice: number;
    eggSell: boolean;
    animalType?: AnimalType;
};

const useInstantBuy = (): { instantBuy: (params: InstantBuyParams) => void } => {
    const { t } = useTranslation();

    const { authType, userAddress, needAuth } = useAuth();

    const invalidateQueryCache = useInvalidateQueryCache(myBidsQueryKey(userAddress), marketplaceOffersQueryKey);

    const instantBuy = useEffectiveCallback(
        async ({ auctionId, assetId, instantPrice, eggSell, animalType }: InstantBuyParams) => {
            if (needAuth()) {
                return;
            }

            try {
                const { waitForTransaction } = await transactionService.invokeAuthService(
                    authService.instantBuy,
                    authType,
                    auctionId,
                    assetId,
                    instantPrice,
                    eggSell,
                    animalType,
                );

                await waitForTransaction();
                await invalidateQueryCache();

                toast(t('duckpage.auction.bought_instantly'), {
                    type: 'success',
                    position: 'top-right',
                });
            } catch (err) {
                showError(err, t);
            }
        },
    );

    return { instantBuy };
};

export default useInstantBuy;
