import { configService } from '../../../../cache-common/ConfigService';

import type { ParsedTransaction } from '../../types';
import { getInvocation } from '../../domain/updates';
import { saveRebirths } from '../../services/rebirths';

const REBIRTH_DAPP_ADDRESS = configService.getValue('REBIRTH_DAPP_ADDRESS');

const DUCK_REBIRTH_METHOD_NAME = 'initRebirth';

const processRebirths = async (transactions: ParsedTransaction[]) => {
    for (const transaction of transactions) {
        const ifInvokedBy = getInvocation(transaction.invokeMethod);

        const duckRebirthTransaction = ifInvokedBy(REBIRTH_DAPP_ADDRESS).methods(DUCK_REBIRTH_METHOD_NAME).get();

        if (duckRebirthTransaction) {
            const { payments } = duckRebirthTransaction;
            const { id: transactionId, height: issueHeight, timestamp } = transaction;

            await saveRebirths({
                assetId: payments[0].assetId,
                assetType: 'DUCK',
                issueHeight,
                timestamp,
                transactionId,
            });
        }
    }
};

export default processRebirths;
