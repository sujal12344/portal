import { configService } from '../../../../cache-common/ConfigService';

import type { ParsedTransaction } from '../../types';
import { getInvocation } from '../../domain/updates';
import { saveBreeding } from '../../services/breeding';

const BREEDER_DAPP_ADDRESS = configService.getValue('BREEDER_DAPP_ADDRESS');
const TURTLES_BREEDER_DAPP_ADDRESS = configService.getValue('TURTLES_BREEDER_DAPP_ADDRESS');

const START_DUCK_BREEDING_METHOD_NAME = 'startDuckBreeding';
const START_TRTL_BREEDING_METHOD_NAME = 'startTRTLBreeding';

const processBreeding = async (transactions: ParsedTransaction[]) => {
    for (const transaction of transactions) {
        const ifInvokedBy = getInvocation(transaction.invokeMethod);

        const startDuckBreedTransaction = ifInvokedBy(BREEDER_DAPP_ADDRESS)
            .methods(START_DUCK_BREEDING_METHOD_NAME)
            .get();

        if (startDuckBreedTransaction) {
            const { payments } = startDuckBreedTransaction;
            const { id: transactionId, height: issueHeight, timestamp } = transaction;

            await saveBreeding({
                asset1Id: payments[0].assetId,
                asset2Id: payments[1].assetId,
                assetType: 'DUCK',
                issueHeight,
                timestamp,
                transactionId,
            });
        }

        const startTrtlBreedTransaction = ifInvokedBy(TURTLES_BREEDER_DAPP_ADDRESS)
            .methods(START_TRTL_BREEDING_METHOD_NAME)
            .get();

        if (startTrtlBreedTransaction) {
            const { payments } = startTrtlBreedTransaction;
            const { id: transactionId, height: issueHeight, timestamp } = transaction;

            await saveBreeding({
                asset1Id: payments[0].assetId,
                asset2Id: payments[1].assetId,
                assetType: 'TRTL',
                issueHeight,
                timestamp,
                transactionId,
            });
        }
    }
};

export default processBreeding;
