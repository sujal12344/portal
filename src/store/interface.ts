import type { WarsState } from '$shared/types';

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
        amountOfDeposit: 0;
        amount: number;
        depositLimit: { min: number | null; max: number | null };
    };
    wars: WarsState;
}
