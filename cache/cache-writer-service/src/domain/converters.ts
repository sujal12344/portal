import type { Long } from '@grpc/proto-loader';
import { address, base58Encode, MAIN_NET_CHAIN_ID, TEST_NET_CHAIN_ID } from '@waves/ts-lib-crypto';
import type {
    _waves_DataTransactionData_DataEntry,
    _waves_events_StateUpdate_AssetDetails,
    _waves_events_StateUpdate_BalanceUpdate,
    _waves_events_StateUpdate_DataEntryUpdate,
    _waves_InvokeScriptResult_Call_Argument,
    BlockchainUpdated,
    InvokeScriptResult,
    StateUpdate,
    TransactionMetadata,
} from 'waves-grpc-services-client';

import type { NftName } from '../../../cache-common/types';
import NftTransfers from '../structures/NftTransfers';
import type {
    AssetDetails,
    BalanceUpdate,
    DataEntryUpdate,
    InvokeArgument,
    InvokeMethod,
    ParsedStateUpdate,
    ParsedTransaction,
    SubCall,
    Token,
} from '../types';

// Ensuring inputs to base58Encode are compatible with its TBinaryIn type (ArrayBuffer vs ArrayBufferLike) so normalize Buffer -> Uint8Array.
const toBinaryIn = (v: Buffer | Uint8Array | string): string | Uint8Array =>
    typeof v === 'string' ? v : Buffer.isBuffer(v) ? new Uint8Array(v) : v;

const b58 = (v: Buffer | Uint8Array | string): string => base58Encode(toBinaryIn(v));

export const valueFromDataEntry = (
    kv: _waves_DataTransactionData_DataEntry,
): {
    value: string | number | Long | boolean;
    type: 'string' | 'boolean' | 'integer';
} => {
    if (kv.value === 'int_value') {
        return {
            type: 'integer',
            value: typeof kv.int_value === 'string' ? parseInt(kv.int_value) : kv.int_value,
        };
    }
    if (kv.value === 'bool_value') {
        return {
            type: 'boolean',
            value: kv.bool_value,
        };
    }
    if (kv.value === 'string_value') {
        return {
            type: 'string',
            value: kv.string_value,
        };
    }

    return {
        value: kv.binary_value.toString(),
        type: 'string',
    };
};

export const getNumberValue = (entry: DataEntryUpdate): number | undefined => (entry ? Number(entry.value) : undefined);

const convertAssetId = (assetId?: Buffer | Uint8Array | string | null) =>
    !assetId || (typeof assetId !== 'string' && assetId.length === 0) ? null : b58(assetId);

const convertArgument = (arg: _waves_InvokeScriptResult_Call_Argument): InvokeArgument => {
    if (arg.value === 'list') {
        return arg.list.items.map(convertArgument);
    }
    if (arg.value === 'integer_value') {
        return parseInt(arg.integer_value.toString());
    }

    return arg[arg.value];
};

const getSubCalls = (invokeScriptResult: InvokeScriptResult): SubCall[] => {
    return (
        invokeScriptResult.invokes?.reduce((result, { dApp, payments, call, stateChanges }) => {
            result.push({
                dApp: b58(dApp),
                functionName: call.function,
                payments: payments.map(({ amount, asset_id }) => ({ assetId: convertAssetId(asset_id), amount })),
                args: call.args.map(convertArgument),
            });
            result.push(...getSubCalls(stateChanges));

            return result;
        }, []) ?? []
    );
};

const convertInvoke = (meta: TransactionMetadata): InvokeMethod | undefined => {
    const { invoke_script, ethereum, metadata } = meta;
    if (metadata !== 'invoke_script' && (metadata !== 'ethereum' || ethereum.invoke == undefined)) {
        return;
    }

    const method = invoke_script ? invoke_script : ethereum.invoke;
    const { payments, result } = method;

    return {
        dApp: b58(method.d_app_address),
        functionName: method.function_name,
        payments: payments.map(({ amount, asset_id }) => ({ assetId: convertAssetId(asset_id), amount })),
        args: method.arguments.map(convertArgument),
        subCalls: getSubCalls(result),
    };
};

const convertAssetDetails = (assetDetails: _waves_events_StateUpdate_AssetDetails | null): AssetDetails => {
    if (assetDetails == null) {
        return null;
    }
    const char =
        process.env.NODE_ENV === 'production' || process.env.LOCAL_PROD ? MAIN_NET_CHAIN_ID : TEST_NET_CHAIN_ID;
    return {
        assetId: convertAssetId(assetDetails.asset_id),
        nft: assetDetails.nft,
        name: assetDetails.name as NftName,
        decimals: assetDetails.decimals,
        description: assetDetails.description,
        issuer: address(b58(assetDetails.issuer), char),
        lastUpdatedHeight: assetDetails.last_updated,
        volume: Number(assetDetails.volume),
    };
};

const convertBalanceUpdate = (balanceUpdate: _waves_events_StateUpdate_BalanceUpdate): BalanceUpdate => ({
    address: b58(balanceUpdate.address),
    assetId: convertAssetId(balanceUpdate.amount_after?.asset_id ?? ''),
    after: Number(balanceUpdate.amount_after?.amount),
    before: Number(balanceUpdate.amount_before),
});

const convertDataEntryUpdate = (dataEntryUpdate: _waves_events_StateUpdate_DataEntryUpdate): DataEntryUpdate => ({
    address: b58(dataEntryUpdate.address),
    key: dataEntryUpdate.data_entry.key,
    value: (dataEntryUpdate.data_entry[dataEntryUpdate.data_entry.value] as string) ?? null,
    oldValue: (dataEntryUpdate.data_entry_before[dataEntryUpdate.data_entry_before.value] as string) ?? null,
});

const convertStateUpdate = (stateUpdate: StateUpdate): ParsedStateUpdate => ({
    assets: stateUpdate.assets.map(({ after, before }) => ({
        after: convertAssetDetails(after),
        before: convertAssetDetails(before),
    })),
    balances: stateUpdate.balances.map(convertBalanceUpdate),
    dataEntries: stateUpdate.data_entries.map(convertDataEntryUpdate),
});

const getTransactionTimestamp = (event: BlockchainUpdated, transactionIndex: number): number => {
    const { body, block, micro_block, transactions_metadata } = event.append;
    const { transactions } = body === 'micro_block' ? micro_block.micro_block.micro_block : block.block;
    const { transaction, waves_transaction } = transactions[transactionIndex];

    return transaction === 'waves_transaction'
        ? parseInt(waves_transaction.timestamp.toString())
        : parseInt(transactions_metadata[transactionIndex].ethereum.timestamp.toString());
};

export const convertTransactions = (
    event: BlockchainUpdated,
): { transactions: ParsedTransaction[]; tokens: Record<string, Token> } => {
    const { append: update, height, referenced_assets } = event;

    const tokens = referenced_assets.reduce((res: Record<string, Token>, { id, name, decimals }) => {
        const assetId = b58(id);
        res[assetId] = {
            assetId,
            name,
            decimals,
        };

        return res;
    }, {});

    const transactions = update.transaction_ids.map((transaction_id, i) => {
        const id = b58(transaction_id);
        const { metadata: txType, sender_address } = update.transactions_metadata[i];
        const sender = b58(sender_address);
        if (['lease'].includes(txType)) {
            return {
                id,
                type: txType,
                sender,
                nftsTransfers: new NftTransfers([]),
                stateUpdates: {
                    assets: [],
                    balances: [],
                    dataEntries: [],
                },
                timestamp: new Date(),
                height,
            };
        }
        const stateUpdates = convertStateUpdate(update.transaction_state_updates[i]);
        if (['ethereum'].includes(txType)) {
            return {
                id,
                type: txType,
                sender,
                invokeMethod: convertInvoke(update.transactions_metadata[i]),
                nftsTransfers: new NftTransfers(stateUpdates.balances),
                stateUpdates,
                timestamp: new Date(),
                height,
            };
        }

        const timestamp = new Date(getTransactionTimestamp(event, i));

        if (['mass_transfer', 'exchange'].includes(txType)) {
            return {
                id,
                type: txType,
                sender,
                nftsTransfers: new NftTransfers([]),
                stateUpdates,
                timestamp,
                height,
            };
        }

        return {
            id,
            type: txType,
            sender,
            invokeMethod: convertInvoke(update.transactions_metadata[i]),
            nftsTransfers: new NftTransfers(stateUpdates.balances),
            stateUpdates,
            timestamp,
            height,
        };
    });

    return {
        transactions,
        tokens,
    };
};
