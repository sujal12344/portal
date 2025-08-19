import { base58Encode } from '@waves/ts-lib-crypto';
import type { _waves_events_BlockchainUpdated_Append } from 'waves-grpc-services-client';

import transactionsRepository from '../../repositories/transactions';
import sentryLoggerService, { SentryLoggingTags } from '../../services/logger';

// Normalize Buffer -> Uint8Array for base58Encode
const b58 = (v: Buffer | Uint8Array | string): string =>
    base58Encode(typeof v === 'string' ? v : Buffer.isBuffer(v) ? new Uint8Array(v) : v);

const processTransactions = async (update: _waves_events_BlockchainUpdated_Append): Promise<void> => {
    const transactions = update.transaction_ids.map((id) => ({
        id: b58(id),
        timestamp: Date.now(),
    }));

    await transactionsRepository.add(transactions).catch((e) =>
        sentryLoggerService.captureException(e, {
            tags: { [SentryLoggingTags.Mongo]: true },
            extra: { transactions, append: update, message: 'Cannot save transactions' },
        }),
    );
};

export default processTransactions;
