import { configService } from '../../../../cache-common/ConfigService';
import { AnimalPrefixes } from '../../../../cache-common/types';

import { getInvocation } from '../../domain/updates';
import { saveRebirths } from '../../services/rebirths';
import type { ParsedTransaction } from '../../types';

const DUCK_REBIRTH_DAPP_ADDRESS = configService.getValue('DUCK_REBIRTH_DAPP_ADDRESS');
const TURTLE_REBIRTH_DAPP_ADDRESS = configService.getValue('TURTLE_REBIRTH_DAPP_ADDRESS');
const CANINE_REBIRTH_DAPP_ADDRESS = configService.getValue('CANINE_REBIRTH_DAPP_ADDRESS');
const FELINE_REBIRTH_DAPP_ADDRESS = configService.getValue('FELINE_REBIRTH_DAPP_ADDRESS');
const EAGLE_REBIRTH_DAPP_ADDRESS = configService.getValue('EAGLE_REBIRTH_DAPP_ADDRESS');
const BULL_REBIRTH_DAPP_ADDRESS = configService.getValue('BULL_REBIRTH_DAPP_ADDRESS');
const ANIMAL_REBIRTH_METHOD_NAME = 'initRebirth';

const processRebirths = async (transactions: ParsedTransaction[]) => {
    for (const transaction of transactions) {
        const ifInvokedBy = getInvocation(transaction.invokeMethod);

        const duckRebirthTransaction = ifInvokedBy(DUCK_REBIRTH_DAPP_ADDRESS).methods(ANIMAL_REBIRTH_METHOD_NAME).get();

        if (duckRebirthTransaction) {
            const { payments } = duckRebirthTransaction;
            const { id: transactionId, height: issueHeight, timestamp } = transaction;

            await saveRebirths({
                assetId: payments[0].assetId,
                assetType: AnimalPrefixes.DUCK,
                issueHeight,
                timestamp,
                transactionId,
            });
        }

        const turtleRebirthTransaction = ifInvokedBy(TURTLE_REBIRTH_DAPP_ADDRESS)
            .methods(ANIMAL_REBIRTH_METHOD_NAME)
            .get();

        if (turtleRebirthTransaction) {
            const { payments } = turtleRebirthTransaction;
            const { id: transactionId, height: issueHeight, timestamp } = transaction;

            await saveRebirths({
                assetId: payments[0].assetId,
                assetType: AnimalPrefixes.TRTL,
                issueHeight,
                timestamp,
                transactionId,
            });
        }

        const caniRebirthTransaction = ifInvokedBy(CANINE_REBIRTH_DAPP_ADDRESS)
            .methods(ANIMAL_REBIRTH_METHOD_NAME)
            .get();

        if (caniRebirthTransaction) {
            const { payments } = caniRebirthTransaction;
            const { id: transactionId, height: issueHeight, timestamp } = transaction;

            await saveRebirths({
                assetId: payments[0].assetId,
                assetType: AnimalPrefixes.CANI,
                issueHeight,
                timestamp,
                transactionId,
            });
        }

        const feliRebirthTransaction = ifInvokedBy(FELINE_REBIRTH_DAPP_ADDRESS)
            .methods(ANIMAL_REBIRTH_METHOD_NAME)
            .get();

        if (feliRebirthTransaction) {
            const { payments } = feliRebirthTransaction;
            const { id: transactionId, height: issueHeight, timestamp } = transaction;

            await saveRebirths({
                assetId: payments[0].assetId,
                assetType: AnimalPrefixes.FELI,
                issueHeight,
                timestamp,
                transactionId,
            });
        }

        const eaglRebirthTransaction = ifInvokedBy(EAGLE_REBIRTH_DAPP_ADDRESS)
            .methods(ANIMAL_REBIRTH_METHOD_NAME)
            .get();

        if (eaglRebirthTransaction) {
            const { payments } = eaglRebirthTransaction;
            const { id: transactionId, height: issueHeight, timestamp } = transaction;

            await saveRebirths({
                assetId: payments[0].assetId,
                assetType: AnimalPrefixes.EAGL,
                issueHeight,
                timestamp,
                transactionId,
            });
        }

        const bullRebirthTransaction = ifInvokedBy(BULL_REBIRTH_DAPP_ADDRESS).methods(ANIMAL_REBIRTH_METHOD_NAME).get();

        if (bullRebirthTransaction) {
            const { payments } = bullRebirthTransaction;
            const { id: transactionId, height: issueHeight, timestamp } = transaction;

            await saveRebirths({
                assetId: payments[0].assetId,
                assetType: AnimalPrefixes.BULL,
                issueHeight,
                timestamp,
                transactionId,
            });
        }
    }
};

export default processRebirths;
