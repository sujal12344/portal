import { useTranslation } from 'react-i18next';

import { toEggs } from '$shared/domain/amounts';

import { couponsQueryKey } from '$/hooks/balances/useCoupons';
import { mantlesQueryKey } from '$/hooks/items/useMantles';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import pricesAndBalanceService from '$/services/api/prices-and-balance';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showSuccessMessage } from '$/services/utils';
import showError from '$/utils/showError';

interface IUseCollectiveFarm {
    afterBuyMantle?: () => void;
}

type TUseBuyMantle = {
    mantlePrice: number;
    handleBuyMantle: () => void;
};

const useBuyMantle = ({ afterBuyMantle }: IUseCollectiveFarm = {}): TUseBuyMantle => {
    const { t } = useTranslation(['AnimalPage', 'PortfolioPage'], { nsMode: 'fallback' });
    const { userAddress, authType } = useAuth();
    const invalidateQueryCache = useInvalidateQueryCache(couponsQueryKey(userAddress), mantlesQueryKey(userAddress));

    const handleBuyMantle = useEffectiveCallback(async () => {
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.buyMantle,
                authType,
                pricesAndBalanceService.MANTLE_PRICE,
            );

            await waitForTransaction();
            await invalidateQueryCache();

            afterBuyMantle?.();

            showSuccessMessage(t, 'you_bought_mantle');
        } catch (err) {
            showError(err, t);
        }
    });

    return { mantlePrice: toEggs(pricesAndBalanceService.MANTLE_PRICE), handleBuyMantle };
};

export default useBuyMantle;
