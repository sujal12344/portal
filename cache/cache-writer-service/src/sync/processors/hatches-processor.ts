import { configService } from '../../../../cache-common/ConfigService';
import { AnimalPrefixes } from '../../../../cache-common/types';

import { checkScriptInvocation } from '../../domain/updates';
import { saveHatches } from '../../services/hatches';
import type { ParsedTransaction } from '../../types';

const DUCK_INCUBATOR_DAPP_ADDRESS = configService.getValue('DUCK_INCUBATOR_DAPP_ADDRESS');
const TURTLES_INCUBATOR_DAPP_ADDRESS = configService.getValue('TURTLES_INCUBATOR_DAPP_ADDRESS');
const MUTANT_BREEDING_DAPP_ADDRESS = configService.getValue('MUTANT_BREEDING_DAPP_ADDRESS');
const FELINES_INCUBATOR_DAPP_ADDRESS = configService.getValue('FELINES_INCUBATOR_DAPP_ADDRESS');
const CANINES_INCUBATOR_DAPP_ADDRESS = configService.getValue('CANINES_INCUBATOR_DAPP_ADDRESS');
const EAGLES_INCUBATOR_DAPP_ADDRESS = configService.getValue('EAGLES_INCUBATOR_DAPP_ADDRESS');
const BULLS_INCUBATOR_DAPP_ADDRESS = configService.getValue('BULLS_INCUBATOR_DAPP_ADDRESS');

const FINISH_MTNT_HATCHING_METHOD_NAME = 'finishMutantHatching';
const FINISH_DUCK_HATCHING_METHOD_NAME = 'finishDuckHatching';
const FINISH_TRTL_HATCHING_METHOD_NAME = 'finishTRTLHatching';
const FINISH_ANIMAL_HATCHING_METHOD_NAME = 'finishHatching';

const processHatches = async (transactions: ParsedTransaction[]) => {
    for (const transaction of transactions) {
        const hasInvocationOf = checkScriptInvocation(transaction.invokeMethod);

        const finishDuckHatchingTransaction = hasInvocationOf(DUCK_INCUBATOR_DAPP_ADDRESS).methods(
            FINISH_DUCK_HATCHING_METHOD_NAME,
        );

        if (finishDuckHatchingTransaction) {
            const { id: transactionId, height: issueHeight, timestamp, nftsTransfers, stateUpdates } = transaction;

            await saveHatches({
                assetId: nftsTransfers.all()[0]?.asset ?? stateUpdates.assets[0]?.after.assetId,
                assetType: AnimalPrefixes.DUCK,
                issueHeight,
                timestamp,
                transactionId,
            });
        }

        const finishTrtlHatchingTransaction = hasInvocationOf(TURTLES_INCUBATOR_DAPP_ADDRESS).methods(
            FINISH_TRTL_HATCHING_METHOD_NAME,
        );

        if (finishTrtlHatchingTransaction) {
            const { id: transactionId, height: issueHeight, timestamp, nftsTransfers, stateUpdates } = transaction;

            await saveHatches({
                assetId: nftsTransfers.all()[0]?.asset ?? stateUpdates.assets[0]?.after.assetId,
                assetType: AnimalPrefixes.TRTL,
                issueHeight,
                timestamp,
                transactionId,
            });
        }
        const finishMtntHatchingTransaction = hasInvocationOf(MUTANT_BREEDING_DAPP_ADDRESS).methods(
            FINISH_MTNT_HATCHING_METHOD_NAME,
        );
        if (finishMtntHatchingTransaction) {
            const { id: transactionId, height: issueHeight, timestamp, nftsTransfers, stateUpdates } = transaction;

            await saveHatches({
                assetId: nftsTransfers.all()[0]?.asset ?? stateUpdates.assets[0]?.after.assetId,
                assetType: AnimalPrefixes.MTNT,
                issueHeight,
                timestamp,
                transactionId,
            });
        }
        const finishFeliHatchingTransaction = hasInvocationOf(FELINES_INCUBATOR_DAPP_ADDRESS).methods(
            FINISH_ANIMAL_HATCHING_METHOD_NAME,
        );
        if (finishFeliHatchingTransaction) {
            const { id: transactionId, height: issueHeight, timestamp, nftsTransfers, stateUpdates } = transaction;

            await saveHatches({
                assetId: nftsTransfers.all()[0]?.asset ?? stateUpdates.assets[0]?.after.assetId,
                assetType: AnimalPrefixes.FELI,
                issueHeight,
                timestamp,
                transactionId,
            });
        }
        const finishCaniHatchingTransaction = hasInvocationOf(CANINES_INCUBATOR_DAPP_ADDRESS).methods(
            FINISH_ANIMAL_HATCHING_METHOD_NAME,
        );

        if (finishCaniHatchingTransaction) {
            const { id: transactionId, height: issueHeight, timestamp, nftsTransfers, stateUpdates } = transaction;

            await saveHatches({
                assetId: nftsTransfers.all()[0]?.asset ?? stateUpdates.assets[0]?.after.assetId,
                assetType: AnimalPrefixes.CANI,
                issueHeight,
                timestamp,
                transactionId,
            });
        }

        const finishEaglHatchingTransaction = hasInvocationOf(EAGLES_INCUBATOR_DAPP_ADDRESS).methods(
            FINISH_ANIMAL_HATCHING_METHOD_NAME,
        );

        if (finishEaglHatchingTransaction) {
            const { id: transactionId, height: issueHeight, timestamp, nftsTransfers, stateUpdates } = transaction;

            await saveHatches({
                assetId: nftsTransfers.all()[0]?.asset ?? stateUpdates.assets[0]?.after.assetId,
                assetType: AnimalPrefixes.EAGL,
                issueHeight,
                timestamp,
                transactionId,
            });
        }

        const finishBullHatchingTransaction = hasInvocationOf(BULLS_INCUBATOR_DAPP_ADDRESS).methods(
            FINISH_ANIMAL_HATCHING_METHOD_NAME,
        );

        if (finishBullHatchingTransaction) {
            const { id: transactionId, height: issueHeight, timestamp, nftsTransfers, stateUpdates } = transaction;

            await saveHatches({
                assetId: nftsTransfers.all()[0]?.asset ?? stateUpdates.assets[0]?.after.assetId,
                assetType: AnimalPrefixes.BULL,
                issueHeight,
                timestamp,
                transactionId,
            });
        }
    }
};

export default processHatches;
