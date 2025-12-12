import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';

import { ASSETS_BIMAP } from '$shared/domain/constants';
import { TOKEN_INFO } from '$shared/services/prices-and-balance/CommonPrices&BalanceService';

import { useSwitch } from '$/hooks/react';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { Option } from '$/pages/BuyEggPage/features/components/Converter/CryptoDropdown';
import AMMPoolService from '$/services/api/AMM-pool';
import { authAddressSelector } from '$/store/selectors';
import useUserTokensBalance from './useUserTokensBalance';

interface TradeOptions {
    amm: string;
}

export const useTradeOptions = ({ amm }: TradeOptions): { pending: boolean; options: Option[]; refetch } => {
    const authAddress = useSelector(authAddressSelector);
    const [pending, turnPendingOn, turnPendingOff] = useSwitch(false);
    const [options, setOptions] = useState<Option[]>([]);
    const { data: balances } = useUserTokensBalance(authAddress);
    function truncateDecimals(num, digits) {
        const numS = num.toString();
        const decPos = numS.indexOf('.');
        const substrLength = decPos === -1 ? numS.length : 1 + decPos + digits;
        const trimmedResult = numS.substr(0, substrLength);

        const finalResult = isNaN(trimmedResult) ? 0 : trimmedResult;

        return parseFloat(finalResult);
    }

    const fetch = useEffectiveCallback(() => {
        turnPendingOn();
        if (!amm) return;
        AMMPoolService.getAvailableAssets(String(amm))
            .then((availableAssets) => {
                setOptions(
                    availableAssets.map((assetId) => {
                        const assetKey = ASSETS_BIMAP.getByValue(assetId)!;
                        const { balance = 0 } =
                            balances?.find(
                                (balance) =>
                                    balance.assetId === assetId || (balance.assetId === null && assetId === 'WAVES'),
                            ) ?? {};
                        return {
                            assetId,
                            type: assetKey,
                            balance: truncateDecimals(Number(balance), 4),
                            cover: TOKEN_INFO[assetKey]?.cover,
                        };
                    }),
                );
            })
            .finally(turnPendingOff);
    });

    useEffect(() => {
        fetch();
    }, [fetch, authAddress, turnPendingOff, turnPendingOn, amm, balances]);

    return { pending, options, refetch: fetch };
};
