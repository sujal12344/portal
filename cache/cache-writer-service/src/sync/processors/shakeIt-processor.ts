import { configService } from '../../../../cache-common/ConfigService';
import type { ParsedTransaction } from '../../types';
import { getInvocation } from '../../domain/updates';
import { saveShakeIt } from '../../services/shakeIt';

const LOOT_BOXES_DAPP_ADDRESS = configService.getValue('LOOT_BOXES_DAPP_ADDRESS');

const SHAKEIT_METHOD_NAME = 'startShakeItBaby';

const processShakeIt = async (transactions: ParsedTransaction[]) => {
    for (const transaction of transactions) {
        const ifInvokedBy = getInvocation(transaction.invokeMethod);

        const shakeItTransaction = ifInvokedBy(LOOT_BOXES_DAPP_ADDRESS).methods(SHAKEIT_METHOD_NAME).get();

        if (shakeItTransaction) {
            const { payments } = shakeItTransaction;
            const { id: transactionId, height: issueHeight, timestamp } = transaction;

            await saveShakeIt({
                assetId: payments[0].assetId,
                assetType: 'ART',
                issueHeight,
                timestamp,
                transactionId,
            });
        }
    }
};

export default processShakeIt;
