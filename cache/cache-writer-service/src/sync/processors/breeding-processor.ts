import { configService } from '../../../../cache-common/ConfigService';
import { AnimalPrefixes } from '../../../../cache-common/types';

import { getInvocation } from '../../domain/updates';
import { saveBreeding } from '../../services/breeding';
import type { ParsedTransaction } from '../../types';

const DUCK_BREEDER_DAPP_ADDRESS = configService.getValue('DUCK_BREEDER_DAPP_ADDRESS');
const TURTLES_BREEDER_DAPP_ADDRESS = configService.getValue('TURTLES_BREEDER_DAPP_ADDRESS');
const MUTANT_BREEDING_DAPP_ADDRESS = configService.getValue('MUTANT_BREEDING_DAPP_ADDRESS');
const START_MTNT_HATCHING_METHOD_NAME = 'startMutantHatching';
const CANINES_BREEDER_DAPP_ADDRESS = configService.getValue('CANINES_BREEDER_DAPP_ADDRESS');
const FELINES_BREEDER_DAPP_ADDRESS = configService.getValue('FELINES_BREEDER_DAPP_ADDRESS');
const EAGLES_BREEDER_DAPP_ADDRESS = configService.getValue('EAGLES_BREEDER_DAPP_ADDRESS');
const BULLS_BREEDER_DAPP_ADDRESS = configService.getValue('BULLS_BREEDER_DAPP_ADDRESS');

const START_DUCK_BREEDING_METHOD_NAME = 'startDuckBreeding';
const START_TRTL_BREEDING_METHOD_NAME = 'startTRTLBreeding';
const START_ANIMAL_BREEDING_METHOD_NAME = 'startBreeding';

const processBreeding = async (transactions: ParsedTransaction[]) => {
    for (const transaction of transactions) {
        const ifInvokedBy = getInvocation(transaction.invokeMethod);

        const startDuckBreedTransaction = ifInvokedBy(DUCK_BREEDER_DAPP_ADDRESS)
            .methods(START_DUCK_BREEDING_METHOD_NAME)
            .get();

        if (startDuckBreedTransaction) {
            const { payments } = startDuckBreedTransaction;
            const { id: transactionId, height: issueHeight, timestamp } = transaction;

            await saveBreeding({
                asset1Id: payments[0].assetId,
                asset2Id: payments[1].assetId,
                assetType: AnimalPrefixes.DUCK,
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
                asset1Id: payments[1].assetId,
                asset2Id: payments[2].assetId,
                assetType: AnimalPrefixes.TRTL,
                issueHeight,
                timestamp,
                transactionId,
            });
        }

        const startMtntHatchTransaction = ifInvokedBy(MUTANT_BREEDING_DAPP_ADDRESS)
            .methods(START_MTNT_HATCHING_METHOD_NAME)
            .get();
        if (startMtntHatchTransaction) {
            const { payments } = startMtntHatchTransaction;
            const { id: transactionId, height: issueHeight, timestamp } = transaction;

            await saveBreeding({
                asset1Id: payments[1].assetId,
                asset2Id: payments[2].assetId,
                assetType: AnimalPrefixes.MTNT,
                issueHeight,
                timestamp,
                transactionId,
            });
        }

        const startFelineBreedTransaction = ifInvokedBy(FELINES_BREEDER_DAPP_ADDRESS)
            .methods(START_ANIMAL_BREEDING_METHOD_NAME)
            .get();

        if (startFelineBreedTransaction) {
            const { payments } = startFelineBreedTransaction;
            const { id: transactionId, height: issueHeight, timestamp } = transaction;

            await saveBreeding({
                asset1Id: payments[1].assetId,
                asset2Id: payments[2].assetId,
                assetType: AnimalPrefixes.FELI,
                issueHeight,
                timestamp,
                transactionId,
            });
        }

        const startCanineBreedTransaction = ifInvokedBy(CANINES_BREEDER_DAPP_ADDRESS)
            .methods(START_ANIMAL_BREEDING_METHOD_NAME)
            .get();

        if (startCanineBreedTransaction) {
            const { payments } = startCanineBreedTransaction;
            const { id: transactionId, height: issueHeight, timestamp } = transaction;

            await saveBreeding({
                asset1Id: payments[1].assetId,
                asset2Id: payments[2].assetId,
                assetType: AnimalPrefixes.CANI,
                issueHeight,
                timestamp,
                transactionId,
            });
        }

        const startEagleBreedTransaction = ifInvokedBy(EAGLES_BREEDER_DAPP_ADDRESS)
            .methods(START_ANIMAL_BREEDING_METHOD_NAME)
            .get();

        if (startEagleBreedTransaction) {
            const { payments } = startEagleBreedTransaction;
            const { id: transactionId, height: issueHeight, timestamp } = transaction;

            await saveBreeding({
                asset1Id: payments[1].assetId,
                asset2Id: payments[2].assetId,
                assetType: AnimalPrefixes.EAGL,
                issueHeight,
                timestamp,
                transactionId,
            });
        }

        const startBullBreedTransaction = ifInvokedBy(BULLS_BREEDER_DAPP_ADDRESS)
            .methods(START_ANIMAL_BREEDING_METHOD_NAME)
            .get();

        if (startBullBreedTransaction) {
            const { payments } = startBullBreedTransaction;
            const { id: transactionId, height: issueHeight, timestamp } = transaction;

            await saveBreeding({
                asset1Id: payments[1].assetId,
                asset2Id: payments[2].assetId,
                assetType: AnimalPrefixes.BULL,
                issueHeight,
                timestamp,
                transactionId,
            });
        }
    }
};

export default processBreeding;
