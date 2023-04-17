import type { Middleware } from 'redux';
import { toast } from 'react-toastify';

import { EConvertFormat } from 'waves-helper/lib/interface';

import { getAssetID } from '$shared/domain/constants';

import buyEggsService, {
    BuyEggsEnum,
    DepositAddressPairEnum,
    DepositTypeEnum,
    IPaymentLogStatus,
} from '$/services/api/buy-eggs';
import { apiService } from '$/services/apiService';

import { StateInterface } from '../interface';
import {
    BUY_EGGS_INIT,
    BUY_EGGS_SET_ASSET,
    BUY_EGGS_SET_STEP,
    buyEggsReset,
    buyEggsSetAddress,
    buyEggsSetDepositLimit,
    buyEggsSetSelectedDepositOption,
    buyEggsSetStep,
} from '../actions/buyEggs.actions';
import { updateBalances } from '../actions/auth.actions';

const BTC_ASSET_ID = getAssetID('BTC');
const ETH_ASSET_ID = getAssetID('ETH');
const USDT_ASSET_ID = getAssetID('USDT');

const buyEggsMiddleware: Middleware = (store) => (next) => (action) => {
    const result = next(action);
    const state: StateInterface = store.getState();
    const step = state.buyEggs.step;
    const asset = state.buyEggs.asset;
    const assetType = state.buyEggs.asset;
    const amount = state.buyEggs.amountOfDeposit;
    const amountOfDeposit = state.buyEggs.amountOfDeposit;
    const address = state.auth.address;
    const authType = state.auth.type;
    let assetId = 'WAVES';
    if (asset === DepositTypeEnum.BTC) {
        assetId = BTC_ASSET_ID;
    } else if (asset === DepositTypeEnum.ETH) {
        assetId = ETH_ASSET_ID;
    } else if (asset === DepositTypeEnum.USDT) {
        assetId = USDT_ASSET_ID;
    }
    switch (action.type) {
        case BUY_EGGS_SET_STEP:
            if (step === BuyEggsEnum.STATUS_UNSUCCESSFUL) {
                clearInterval(window.buyEggGetAssetBalance);
                buyEggsService.setLog({
                    timeStart: window.timeStart,
                    address,
                    price: amount,
                    currency: asset,
                    status: IPaymentLogStatus.translationError,
                });
            } else if (step === BuyEggsEnum.STATUS_SUCCESSFUL) {
                clearInterval(window.buyEggGetAssetBalance);
                store.dispatch(updateBalances(address));
                setTimeout(() => {
                    store.dispatch(updateBalances(address));
                }, 5000);
                buyEggsService.setLog({
                    timeStart: window.timeStart,
                    address,
                    price: amount,
                    currency: asset,
                    status: IPaymentLogStatus.eggsTransferred,
                });
            } else if (step === BuyEggsEnum.PENDING_PAYMENT) {
                buyEggsService.setLog({
                    timeStart: window.timeStart,
                    address,
                    price: amount,
                    currency: asset,
                    status: IPaymentLogStatus.fundsSent,
                });
                store.dispatch(buyEggsSetStep(BuyEggsEnum.LOADING));
                let startBalance: null | number = null;
                window.buyEggGetAssetBalance = setInterval(() => {
                    if (assetId)
                        apiService
                            .getAssetBalance(assetId, address)
                            .then((e) => {
                                const balance =
                                    buyEggsService.lazyWavesHelper.convertAmount(
                                        EConvertFormat.blockchain,
                                        EConvertFormat.code,
                                        asset,
                                        e ?? 0,
                                    ) || 0;
                                if (startBalance === null) {
                                    startBalance = balance;
                                } else if (startBalance !== balance) {
                                    if (balance >= startBalance + amountOfDeposit) {
                                        buyEggsService.setLog({
                                            timeStart: window.timeStart,
                                            address,
                                            price: amount,
                                            currency: asset,
                                            status: IPaymentLogStatus.moneyArrived,
                                        });
                                        clearInterval(window.buyEggGetAssetBalance);
                                        store.dispatch(buyEggsSetStep(BuyEggsEnum.FOUR));
                                        toast('Funds have been credited to the account', {
                                            type: 'success',
                                            position: 'top-right',
                                        });
                                    }
                                }
                            })
                            .catch(() => {
                                store.dispatch(buyEggsSetStep(BuyEggsEnum.STATUS_UNSUCCESSFUL));
                            });
                }, 1000);
            } else if (step === BuyEggsEnum.PENDING_TRANSFER_EGGS) {
                clearInterval(window.buyEggGetAssetBalance);
                store.dispatch(buyEggsSetStep(BuyEggsEnum.LOADING));
                const amount =
                    buyEggsService.lazyWavesHelper.convertAmount(
                        EConvertFormat.code,
                        EConvertFormat.blockchain,
                        asset,
                        amountOfDeposit,
                    ) || 0;
                buyEggsService
                    .buyEggs(amount, authType, assetId)
                    .then(() => {
                        store.dispatch(buyEggsSetStep(BuyEggsEnum.STATUS_SUCCESSFUL));
                        buyEggsService.setLog({
                            timeStart: window.timeStart,
                            address,
                            price: amount,
                            currency: asset,
                            status: IPaymentLogStatus.eggsTransferred,
                        });
                    })
                    .catch(() => {
                        store.dispatch(buyEggsSetStep(BuyEggsEnum.STATUS_UNSUCCESSFUL));
                    });
            }
            break;
        case BUY_EGGS_SET_ASSET:
            if (asset === DepositTypeEnum.ETH || asset === DepositTypeEnum.USDT || asset === DepositTypeEnum.BTC) {
                const publicKey = state.auth.publicKey;
                let pair = DepositAddressPairEnum.USDT_BSC;
                if (assetType === DepositTypeEnum.ETH) {
                    pair = DepositAddressPairEnum.ETH_ETH;
                } else if (assetType === DepositTypeEnum.USDT) {
                    pair = DepositAddressPairEnum.USDT_BSC;
                } else if (assetType === DepositTypeEnum.BTC) {
                    pair = DepositAddressPairEnum.BTC_BTC;
                }
                buyEggsService.getDepositAddress(publicKey, authType, pair).then((data) => {
                    store.dispatch(buyEggsSetAddress(data.address));
                    store.dispatch(buyEggsSetDepositLimit(data.depositLimits.min, data.depositLimits.max));
                });
                store.dispatch(buyEggsSetSelectedDepositOption(DepositTypeEnum.ETH));
            } else {
                const address = state.auth.address;
                store.dispatch(buyEggsSetAddress(address));
                store.dispatch(buyEggsSetSelectedDepositOption(DepositTypeEnum.Waves));
                store.dispatch(buyEggsSetDepositLimit(null, null));
            }
            break;
        case BUY_EGGS_INIT:
            window.timeStart = new Date().getTime();
            store.dispatch(buyEggsReset());
            store.dispatch(buyEggsSetAddress(state.auth.address));
            break;
    }

    return result;
};

export default buyEggsMiddleware;
