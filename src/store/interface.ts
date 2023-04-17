import type { WarsState } from '$shared/types';

import { BuyEggsEnum, DepositTypeEnum } from '$/services/api/buy-eggs';

export interface StateInterface {
    auth: {
        eggsBalance: number;
        wavesBalance: number;
        publicKey: string;
        type: string;
        address: string;
    };
    buyEggs: {
        address: string;
        token: string;
        asset: DepositTypeEnum;
        depositOptions: [DepositTypeEnum.Waves];
        depositSelectedOption: DepositTypeEnum;
        amountOfDeposit: 0;
        depositType: DepositTypeEnum;
        step: BuyEggsEnum;
        amount: number;
        depositLimit: { min: number | null; max: number | null };
    };
    wars: WarsState;
}
