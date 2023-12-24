import { useTranslation } from 'react-i18next';
import { useRecoilState } from 'recoil';
import { toast } from 'react-toastify';

import type { ArtefactType } from '$shared/types';

import { authService } from '$/services/authentication';
import transactionService from '$/services/api/transaction';
import { showErrorMessage } from '$/services/utils';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import { directMarketItemsQueryKey } from '$/hooks/direct-market/useDirectMarketItems';
import useDirectMarketItemPrice from '$/hooks/direct-market/useDirectMarketItemPrice';
import showError from '$/utils/showError';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';

import { cosmeticItemsUpdatingAtom } from '../state/updates';

const useBatchBuy = (itemType: ArtefactType, itemAmount: integer): (() => void) => {
    const { t } = useTranslation();
    const { price, assetId: priceAssetId } = useDirectMarketItemPrice(itemType);
    const { authType, needAuth } = useAuth();
    const [isUpdating, setIsUpdating] = useRecoilState(cosmeticItemsUpdatingAtom);
    const invalidateQueryCache = useInvalidateQueryCache(directMarketItemsQueryKey());
    const { data: extraFee } = useOracleStaticValue('extraFee');

    return useEffectiveCallback(async () => {
        if (needAuth() || isUpdating) {
            return;
        }

        if (!price) {
            return showErrorMessage(t, 'Price is not discovered');
        }

        setIsUpdating(true);
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.directBuyItemMultiple,
                authType,
                itemType,
                itemAmount,
                (price * itemAmount) as integer,
                priceAssetId,
                extraFee,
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
        setIsUpdating(false);
    });
};

export default useBatchBuy;
