import { useTranslation } from 'react-i18next';

import { toEggs } from '$shared/domain/amounts';

import { authService } from '$/services/authentication';
import transactionService from '$/services/api/transaction';
import { showSuccessMessage } from '$/services/utils';
import pricesAndBalanceService from '$/services/api/prices-and-balance';
import showError from '$/utils/showError';
import { couponsQueryKey } from '$/hooks/balances/useCoupons';
import { mantlesQueryKey } from '$/hooks/items/useMantles';
import useAuth from '$/hooks/useAuth';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useDiscountedPrice from '$/hooks/balances/useDiscountedPrice';

interface IUseCollectiveFarm {
    afterBuyMantle?: () => void;
}

type TUseBuyMantle = {
    mantlePrice: number;
    handleBuyMantle: () => void;
};

const useBuyMantle = ({ afterBuyMantle }: IUseCollectiveFarm = {}): TUseBuyMantle => {
    const { t } = useTranslation();
    const { userAddress, authType } = useAuth();
    const { discountedPrice: mantlePrice } = useDiscountedPrice(pricesAndBalanceService.MANTLE_PRICE);
    const invalidateQueryCache = useInvalidateQueryCache(couponsQueryKey(userAddress), mantlesQueryKey(userAddress));

    const handleBuyMantle = useEffectiveCallback(async () => {
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.buyMantle,
                authType,
                mantlePrice,
            );

            await waitForTransaction();
            await invalidateQueryCache();

            afterBuyMantle?.();

            showSuccessMessage(t, 'portfolio.you_bought_mantle');
        } catch (err) {
            showError(err, t);
        }
    });

    return { mantlePrice: toEggs(mantlePrice), handleBuyMantle };
};

export default useBuyMantle;
