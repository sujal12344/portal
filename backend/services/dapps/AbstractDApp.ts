import type { InvokeScriptTransaction, InvokeScriptCallArgument } from '@waves/ts-types';
import { invokeScript, type WithId, type WithProofs } from '@waves/waves-transactions';

type TransactionParams = {
    feeAssetId?: string | null;
    fee?: number;
    call: {
        function: string;
        args?: Array<InvokeScriptCallArgument<integer>>;
    };
    payment?: Array<{
        assetId?: string | null;
        amount: integer;
    }>;
};

abstract class AbstractDApp {
    protected abstract DAPP_ADDRESS: string;

    protected abstract SEED: string;

    protected createInvokeScript =
        <Args extends any[]>(transactionBuilder: (...args: Args) => TransactionParams, authSeed?: string) =>
        (...args: Args): InvokeScriptTransaction & WithId & WithProofs => {
            const { call, feeAssetId, payment, fee } = transactionBuilder(...args);
            const seed = authSeed ?? this.SEED;

            if (!seed) {
                throw new Error('Seed is not provided');
            }

            return invokeScript(
                {
                    dApp: this.DAPP_ADDRESS,
                    call,
                    feeAssetId,
                    fee,
                    payment,
                },
                seed,
            );
        };
}

export default AbstractDApp;
