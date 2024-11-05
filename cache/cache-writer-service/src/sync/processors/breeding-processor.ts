import { configService } from '../../../../cache-common/ConfigService';

import { getInvocation } from '../../domain/updates';
import caninesRepository from '../../repositories/canine';
import ducksRepository from '../../repositories/ducks';
import felinesRepository from '../../repositories/feline';
import turtlesRepository from '../../repositories/turtles';
import { saveBreeding } from '../../services/breeding';
import type { ParsedTransaction } from '../../types';

const DUCK_BREEDER_DAPP_ADDRESS = configService.getValue('DUCK_BREEDER_DAPP_ADDRESS');
const TURTLES_BREEDER_DAPP_ADDRESS = configService.getValue('TURTLES_BREEDER_DAPP_ADDRESS');
const MUTANT_BREEDING_DAPP_ADDRESS = configService.getValue('MUTANT_BREEDING_DAPP_ADDRESS');
const START_MTNT_HATCHING_METHOD_NAME = 'startMutantHatching';
const CANINES_BREEDER_DAPP_ADDRESS = configService.getValue('CANINES_BREEDER_DAPP_ADDRESS');
const FELINES_BREEDER_DAPP_ADDRESS = configService.getValue('FELINES_BREEDER_DAPP_ADDRESS');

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
                asset1Id: payments[1].assetId,
                asset2Id: payments[2].assetId,
                assetType: 'TRTL',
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
                assetType: 'MTNT',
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
                assetType: 'FELI',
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
                issueHeight,
                timestamp,
                transactionId,
            });
        }
    }
};

export default processBreeding;
