import { useEffect, useMemo, useRef, useState } from 'react';

import {
    SwapClient,
    SwapClientErrorCode,
    type SwapClientInvokeTransaction,
    type SwapClientResponse,
} from '@keeper-wallet/swap-client';

import { ASSET, type Assets } from '$shared/constants';
import { ASSETS_BIMAP } from '$shared/domain/constants';
import { int, isDevEnv, noop } from '$shared/utils';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { whereEq } from '$/utils/functional';

interface ExchangeOptions {
    fromAmountCoins: integer;
    fromAssetId: keyof Assets;
    toAssetId: keyof Assets;
}

interface ExchangeReturn {
    toAmountCoins: integer;
    transaction: SwapClientInvokeTransaction | null;
    unsubscribe: () => void;
}

const getAssetId = (assetKey: keyof Assets) =>
    isDevEnv() ? ASSET.PRODUCTION[assetKey] : ASSETS_BIMAP.getByKey(assetKey);

const useKeeperExchanger = (options: ExchangeOptions): ExchangeReturn => {
    const { fromAmountCoins, fromAssetId, toAssetId } = options;
    const [toAmountCoins, setToAmountCoins] = useState<integer>(int(0));
    const [transaction, setTransaction] = useState<SwapClientInvokeTransaction | null>(null);
    const unsubscribeRef = useRef<() => void>(noop);
    const swapClient = useRef(new SwapClient());

    const swapParams = useMemo(
        () => ({
            amountCoins: fromAmountCoins.toString(),
            fromAssetId: getAssetId(fromAssetId),
            toAssetId: getAssetId(toAssetId),
            slippageTolerance: 0.1,
        }),
        [fromAmountCoins, fromAssetId, toAssetId],
    );

    const onData = useEffectiveCallback((vendor: string, response: SwapClientResponse) => {
        if (response.type === 'error' && isDevEnv()) {
            if (response.code === SwapClientErrorCode.INVALID_ASSET_PAIR) {
                console.error(`${vendor} cannot perform swap with given asset pair`);
            } else if (response.code === SwapClientErrorCode.UNAVAILABLE) {
                console.error(`${vendor} service is not available at the moment`);
            } else if (response.code === SwapClientErrorCode.UNEXPECTED) {
                console.error(`Something really bad happened with ${vendor}`);
            }
        } else if (
            response.type === 'data' &&
            whereEq(swapParams, response.swapParams) &&
            parseInt(response.amountCoins, 10)
        ) {
            setToAmountCoins(int(parseInt(response.amountCoins, 10)));
            setTransaction(response.tx);
        }
    });
    const onError = useEffectiveCallback(() => {
        console.error('Could not connect to the swap service');
    });

    useEffect(() => {
        unsubscribeRef.current = swapClient.current.subscribe({ onData, onError });

        return unsubscribeRef.current;
    }, [onData, onError]);

    useEffect(() => {
        swapClient.current.setSwapParams(swapParams);
    }, [swapParams]);

    return { toAmountCoins, transaction, unsubscribe: unsubscribeRef.current };
};

export default useKeeperExchanger;
