import { Action, AnyAction } from 'redux';

import { BuyEggsEnum, DepositTypeEnum } from '$/services/api/buy-eggs';

export const BUY_EGGS_SET_STEP = 'BUY_EGGS_SET_STEP';
export const BUY_EGGS_INIT = 'BUY_EGGS_INIT';
export const BUY_EGGS_RESET = 'BUY_EGGS_RESET';
export const BUY_EGGS_SET_ADDRESS = 'BUY_EGGS_SET_ADDRESS';
export const BUY_EGGS_SET_DEPOSIT_TYPE = 'BUY_EGGS_SET_DEPOSIT_TYPE';
export const BUY_EGGS_SET_DEPOSIT_LIMIT = 'BUY_EGGS_SET_DEPOSIT_LIMIT';
export const BUY_EGGS_SET_ASSET = 'BUY_EGGS_SET_ASSET';
export const BUY_EGGS_SET_DEPOSIT_OPTIONS = 'BUY_EGGS_SET_DEPOSIT_OPTIONS';
export const BUY_EGGS_SET_DEPOSIT_AMOUNT = 'BUY_EGGS_SET_DEPOSIT_AMOUNT';
export const BUY_EGGS_SET_SELECTED_DEPOSIT_OPTION = 'BUY_EGGS_SET_SELECTED_DEPOSIT_OPTION';

export function buyEggsInit(): Action {
    return { type: BUY_EGGS_INIT };
}
export function buyEggsSetDepositLimit(min: number | null, max: number | null): AnyAction {
    return { type: BUY_EGGS_SET_DEPOSIT_LIMIT, depositLimit: { min, max } };
}
export function buyEggsSetDepositAmount(amountOfDeposit: number): AnyAction {
    return { type: BUY_EGGS_SET_DEPOSIT_AMOUNT, amountOfDeposit };
}
export function buyEggsSetStep(step: BuyEggsEnum): AnyAction {
    return { type: BUY_EGGS_SET_STEP, step };
}
export function buyEggsReset(): AnyAction {
    return { type: BUY_EGGS_RESET };
}
export function buyEggsSetAddress(address: string): AnyAction {
    return { type: BUY_EGGS_SET_ADDRESS, address };
}
export function buyEggsSetAsset(asset: DepositTypeEnum): AnyAction {
    return { type: BUY_EGGS_SET_ASSET, asset };
}
export function buyEggsSetSelectedDepositOption(depositOption: DepositTypeEnum): AnyAction {
    switch (depositOption) {
        case DepositTypeEnum.ETH:
            return {
                type: BUY_EGGS_SET_SELECTED_DEPOSIT_OPTION,
                depositSelectedOption: DepositTypeEnum.ETH,
            };
        case DepositTypeEnum.Waves:
            return {
                type: BUY_EGGS_SET_SELECTED_DEPOSIT_OPTION,
                depositSelectedOption: DepositTypeEnum.Waves,
            };
    }
    return { type: '' };
}
