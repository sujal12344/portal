import { useDispatch, useSelector } from 'react-redux';
import dayjs from 'dayjs';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { ASSETS_BIMAP } from '$shared/domain/constants';
import { roundAmount } from '$shared/domain/amounts';
import DECIMALS from '$shared/domain/decimals';
import { Assets } from '$shared/constants';

import { authAddressSelector, authPublicKeySelector, authTypeSelector } from '$/store/selectors';
import transactionService from '$/services/api/transaction';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import { useActiveDepositsList, useUpdateDeposit } from '$/hooks/deposits/useDepositsList';
import buyEggsService, {
    DepositAddressPairEnum,
    IPaymentLogStatus,
    TransferAddress,
    TransferPlatform,
} from '$/services/api/buy-eggs';
import { useSwitch } from '$/hooks/react';
import { updateBalances } from '$/store/actions/auth.actions';
import { createUserBalanceQueryKey } from '$/hooks/balances';

import { useBuyWithCrypto } from './context';
import { BuyCryptoStepsEnum } from './types';

const MAX_AGE_TO_PING = 1000 * 60 * 60 * 24 * 7; // 1 week
const TIMEOUT = 5000;

export const useWaitForFillingBalance = (
    onFilling?: (args: { cryptoType: keyof Assets; receivedAmount: number }) => void,
): void => {
    const { data: deposits = [] } = useActiveDepositsList();
    const timerRef = useRef<NodeJS.Timer>();
    const waitForFillingDeposits = useMemo(
        () => deposits.filter(({ status }) => status === IPaymentLogStatus.fundsSent),
        [deposits],
    );
    const theOldestInProcessDeposit = waitForFillingDeposits[waitForFillingDeposits.length - 1];

    const { mutate: updateDeposit } = useUpdateDeposit();
    const address = useSelector(authAddressSelector);

    const pingTransfers = useCallback(async () => {
        if (!theOldestInProcessDeposit) {
            return;
        }

        const arrivedCurrencies: Array<keyof Assets> = [];
        const transfers = await transactionService.getTransferTxs({
            recipient: address,
            timeStart: theOldestInProcessDeposit.timeStart,
        });

        transfers.forEach((transfer) => {
            const transferCryptoType = ASSETS_BIMAP.getByValue(transfer.assetId || 'WAVES') ?? 'WAVES';
            const transferAmount = roundAmount(transfer.amount * DECIMALS[transferCryptoType], transferCryptoType);
            const transferTimestamp = dayjs(transfer.timestamp).valueOf();

            waitForFillingDeposits.forEach(({ currency, price, timeStart }) => {
                const depositCryptoType = ASSETS_BIMAP.getByValue(currency);

                if (
                    depositCryptoType === transferCryptoType &&
                    transferTimestamp > timeStart &&
                    transferAmount > price &&
                    !arrivedCurrencies.includes(depositCryptoType)
                ) {
                    arrivedCurrencies.push(depositCryptoType);
                    updateDeposit({
                        timeStart,
                        address,
                        price,
                        currency,
                        status: IPaymentLogStatus.moneyArrived,
                        receivedAmount: transfer.amount * DECIMALS[transferCryptoType],
                    });

                    onFilling?.({
                        cryptoType: transferCryptoType,
                        receivedAmount: transfer.amount * DECIMALS[transferCryptoType],
                    });
                }
            });
        });

        const shouldContinuePing =
            arrivedCurrencies.length < waitForFillingDeposits.length &&
            dayjs().valueOf() - theOldestInProcessDeposit.timeStart < MAX_AGE_TO_PING;

        if (shouldContinuePing) {
            timerRef.current = setTimeout(pingTransfers, TIMEOUT);
        }
    }, [theOldestInProcessDeposit, address, waitForFillingDeposits, updateDeposit, onFilling]);

    useEffect(() => {
        pingTransfers();

        return () => {
            if (timerRef.current) {
                // @ts-ignore
                clearTimeout(timerRef.current);
            }
        };
    }, [pingTransfers]);
};

const externalCryptoTypeToPairMap: Partial<Record<keyof Assets, DepositAddressPairEnum>> = {
    ETH: DepositAddressPairEnum.ETH_ETH,
    USDT: DepositAddressPairEnum.USDT_BSC,
    BTC: DepositAddressPairEnum.BTC_BTC,
};

type TransferData = TransferAddress & {
    network: TransferPlatform['name'];
};

export const useTransferAddress = (
    cryptoType: keyof Assets,
): { pending: boolean; error: string; data: TransferData } => {
    const address = useSelector(authAddressSelector);
    const authType = useSelector(authTypeSelector);
    const publicKey = useSelector(authPublicKeySelector);
    const [pending, turnPendingOn, turnPendingOff] = useSwitch(false);
    const [error, setError] = useState('');
    const [data, setData] = useState<TransferData>({
        address,
        depositLimits: {
            min: 0,
            max: Infinity,
        },
        network: 'Waves',
    });

    useEffect(() => {
        const getData = async () => {
            const pair = externalCryptoTypeToPairMap[cryptoType];

            if (pair) {
                try {
                    turnPendingOn();
                    const newData = await buyEggsService.getDepositAddress(publicKey, authType, pair);
                    const { name: network } = await buyEggsService.getDepositNetwork(pair.split('_')[1]);
                    setData({ ...newData, network });
                    setError('');
                } catch (e) {
                    console.error(e);
                    setError('Error');
                } finally {
                    turnPendingOff();
                }
            } else {
                setData({
                    address,
                    depositLimits: {
                        min: 0,
                        max: Infinity,
                    },
                    network: 'Waves',
                });
                setError('');
            }
        };

        getData();
    }, [address, authType, cryptoType, publicKey, turnPendingOff, turnPendingOn]);

    return { pending, data, error };
};

export const useHandleConvert = (): { pending: boolean; handleConvert: () => void } => {
    const dispatch = useDispatch();
    const { mutate: updateDeposit } = useUpdateDeposit();
    const { exchangeData, setCurrentStep, depositTimeStart } = useBuyWithCrypto();
    const { cryptoCount, cryptoType } = exchangeData;
    const authType = useSelector(authTypeSelector);
    const address = useSelector(authAddressSelector);
    const [pending, turnPendingOn, turnPendingOff] = useSwitch(false);
    const invalidateQueryCache = useInvalidateQueryCache(createUserBalanceQueryKey(cryptoType)(address));
    const assetId = ASSETS_BIMAP.getByKey(cryptoType) ?? '';

    const handleConvert = useCallback(() => {
        const amount = roundAmount(cryptoCount * DECIMALS[cryptoType], cryptoType);

        turnPendingOn();
        buyEggsService
            .buyEggs(amount, authType, assetId)
            .then(() => {
                setCurrentStep(BuyCryptoStepsEnum.SUCCESS);
                dispatch(updateBalances(address));
                updateDeposit({
                    timeStart: depositTimeStart,
                    address,
                    price: amount,
                    currency: assetId,
                    status: IPaymentLogStatus.eggsTransferred,
                });
                return invalidateQueryCache();
            })
            .finally(turnPendingOff);
    }, [
        address,
        assetId,
        authType,
        cryptoCount,
        cryptoType,
        depositTimeStart,
        dispatch,
        invalidateQueryCache,
        setCurrentStep,
        turnPendingOff,
        turnPendingOn,
        updateDeposit,
    ]);

    return { pending, handleConvert };
};
