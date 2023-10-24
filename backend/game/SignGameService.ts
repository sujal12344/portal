import { customData } from '@waves/waves-transactions';

import type { Gameplay, GameplayTransactionType } from '$shared/types';
import { GAME_SIGN_PUBLIC_KEY } from '$shared/constants';

import GameTxModel from './models/gameTx';
import { GameTxVariant } from './models/gameTx/gameTxType';
import { sha256 } from '@waves/ts-lib-crypto';

export default class SignGameService {
    public static checkTransactionIsValid(gameplay: Gameplay, transaction: GameplayTransactionType): boolean {
        if (!transaction.publicKeys || !transaction.publicKeys.length) return false;
        console.log(gameplay.players);
        return Array.from(gameplay.players.values()).every(({ id }) => {
            const encodedAddress = new TextEncoder().encode(
                id + transaction.data.find((data) => data.key === 'gameId').value,
            );
            return transaction.data.some(({ value }) => value === sha256(encodedAddress).join(''));
        });
    }

    public static async signTransactions(
        gameId: string,
        transactions: GameplayTransactionType[],
        unHashedPlayersData: Array<{
            key: string;
            type: string;
            value: string;
        }>,
    ): Promise<void> {
        const mergedTransaction = { ...transactions[0] };
        mergedTransaction.signatures.push(...transactions[1].signatures);
        mergedTransaction.publicKeys.push(...transactions[1].publicKeys);
        mergedTransaction.signatures.push(
            customData(
                {
                    version: 2,
                    data: mergedTransaction.data,
                    publicKey: GAME_SIGN_PUBLIC_KEY,
                },
                process.env.GAME_ACCOUNT_SEED || 'dev seed',
            ).signature,
        );
        mergedTransaction.publicKeys.push(GAME_SIGN_PUBLIC_KEY);
        await GameTxModel.create({
            gameId,
            type: GameTxVariant.Start,
            tx: mergedTransaction,
            playerData: unHashedPlayersData,
        });
    }

    public static async signGameOverTransaction(
        gameId: string,
        transaction: GameplayTransactionType,
        unHashedPlayersData: Array<{
            key: string;
            type: string;
            value: string;
        }>,
    ): Promise<void> {
        const txDocument = await GameTxModel.findOne({ gameId, type: GameTxVariant.End });

        if (txDocument) {
            const tx = { ...txDocument.toJSON().tx };
            tx.signatures.push(...transaction.signatures);
            tx.publicKeys.push(...transaction.publicKeys);
            tx.signatures.push(
                customData(
                    {
                        version: 2,
                        data: tx.data as any,
                        publicKey: GAME_SIGN_PUBLIC_KEY,
                    },
                    process.env.GAME_ACCOUNT_SEED || 'dev seed',
                ).signature,
            );
            tx.publicKeys.push(GAME_SIGN_PUBLIC_KEY);
            txDocument.tx = tx;
            await txDocument.save();
        } else {
            await GameTxModel.create({
                gameId,
                type: GameTxVariant.End,
                tx: transaction,
                playerData: unHashedPlayersData,
            });
        }
    }
}
