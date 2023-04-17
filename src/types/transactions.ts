/**
 * @deprecated
 */
export interface ITransactionsInfo {
    type: number;
    id: string;
    sender: string;
    senderPublicKey: string;
    recipient: string;
    assetId: string;
    amount: number;
    fee: number;
    timestamp: number;
    attachment: number;
    signature: string;
    height: number;
    stateChanges: {
        transfers: Array<{ address: string; asset: string; amount: number }>;
    };
}

export interface IMassTransfer {
    applicationStatus: string;
    assetId: string;
    attachment: string;
    fee: number;
    height: number;
    id: string;
    proofs: string[];
    sender: string;
    senderPublicKey: string;
    timestamp: string;
    transfers: Array<{ amount: number; recipient: string }>;
    type: number;
    version: number;
}

/**
 * @deprecated
 */
export interface ITransactions {
    applicationStatus: string;
    call: {
        function: string;
        args: Array<{
            type: string;
            value: string;
        }>;
    };
    dApp: string;
    fee: number;
    height: number;
    id: string;
    payment: Array<{ amount: number; assetId: string }>;
    proofs: string[];
    sender: string;
    senderPublicKey: string;
    timestamp: string;
    type: number;
    version: number;
}
