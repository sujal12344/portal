import type { AnyAction } from 'redux';

import type { RootState } from '$/store';
import { BuyEggsEnum, DepositTypeEnum } from '$/services/api/buy-eggs';

import {
    BUY_EGGS_RESET,
    BUY_EGGS_SET_ADDRESS,
    BUY_EGGS_SET_ASSET,
    BUY_EGGS_SET_DEPOSIT_AMOUNT,
    BUY_EGGS_SET_DEPOSIT_LIMIT,
    BUY_EGGS_SET_DEPOSIT_OPTIONS,
    BUY_EGGS_SET_DEPOSIT_TYPE,
    BUY_EGGS_SET_SELECTED_DEPOSIT_OPTION,
    BUY_EGGS_SET_STEP,
} from '../actions/buyEggs.actions';

const initState = {
    address: '',
    depositType: DepositTypeEnum.WAVES,
    depositOptions: [DepositTypeEnum.Waves],
    asset: DepositTypeEnum.WAVES,
    depositSelectedOption: DepositTypeEnum.Waves,
    amountOfDeposit: 0,
    depositLimit: { min: null, max: null },
    step: BuyEggsEnum.ONE,
};

// eslint-disable-next-line default-param-last
export default function buyEggs(state = initState, action: AnyAction): RootState {
    switch (action.type) {
        case BUY_EGGS_SET_DEPOSIT_LIMIT:
            return {
                ...state,
                depositLimit: action.depositLimit,
            };
        case BUY_EGGS_SET_DEPOSIT_AMOUNT:
            return {
                ...state,
                amountOfDeposit: action.amountOfDeposit,
            };
        case BUY_EGGS_SET_STEP:
            return {
                ...state,
                step: action.step,
            };
        case BUY_EGGS_SET_SELECTED_DEPOSIT_OPTION:
            return {
                ...state,
                depositSelectedOption: action.depositSelectedOption,
            };
        case BUY_EGGS_RESET:
            return {
                ...initState,
            };
        case BUY_EGGS_SET_DEPOSIT_OPTIONS:
            return {
                ...state,
                depositOptions: action.depositOptions,
            };
        case BUY_EGGS_SET_ASSET:
            return {
                ...state,
                asset: action.asset,
            };
        case BUY_EGGS_SET_DEPOSIT_TYPE:
            return {
                ...state,
                depositType: action.depositType,
            };
        case BUY_EGGS_SET_ADDRESS:
            return {
                ...state,
                address: action.address,
            };
    }
    return state;
}
