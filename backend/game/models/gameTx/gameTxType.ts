import type { GameplayTransactionType } from '$shared/types';

export enum GameTxVariant {
    Start,
    End,
}

export interface GameTxType {
    type: GameTxVariant;
    gameId: string;
    tx: GameplayTransactionType;
}
