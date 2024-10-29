import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';

import { ASSETS_BIMAP } from '$shared/domain/constants';
import { TOKEN_INFO } from '$shared/services/prices-and-balance/CommonPrices&BalanceService';

import { useSwitch } from '$/hooks/react';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { Option } from '$/pages/BuyEggPage/features/components/Converter/CryptoDropdown';
import AMMPoolService from '$/services/api/AMM-pool';
import pricesBalanceService from '$/services/api/prices-and-balance';
import { authAddressSelector } from '$/store/selectors';

interface TradeOptions {
    amm: string;
}
// eslint-disable-next-line import/prefer-default-export
export const useTradeOptions = ({ amm }: TradeOptions): { pending: boolean; options: Option[]; refetch } => {
    const authAddress = useSelector(authAddressSelector);
    const [pending, turnPendingOn, turnPendingOff] = useSwitch(false);
    const [options, setOptions] = useState<Option[]>([]);

    function truncateDecimals(num, digits) {
        const numS = num.toString();
        const decPos = numS.indexOf('.');
        const substrLength = decPos === -1 ? numS.length : 1 + decPos + digits;
        const trimmedResult = numS.substr(0, substrLength);
        // eslint-disable-next-line no-restricted-globals
        const finalResult = isNaN(trimmedResult) ? 0 : trimmedResult;

        return parseFloat(finalResult);
    }

    const fetch = useEffectiveCallback(() => {
        turnPendingOn();
        if (!amm) return;
        Promise.all([
            AMMPoolService.getAvailableAssets(String(amm)),
            pricesBalanceService.getUserTokensBalance(authAddress),
        ])
            .then(([availableAssets, balances]) => {
                setOptions(
                    availableAssets.map((assetId) => {
                        const assetKey = ASSETS_BIMAP.getByValue(assetId)!;
                        const { balance = 0 } =
                            balances.find(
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
    }, [fetch, authAddress, turnPendingOff, turnPendingOn, amm]);

    return { pending, options, refetch: fetch };
};
