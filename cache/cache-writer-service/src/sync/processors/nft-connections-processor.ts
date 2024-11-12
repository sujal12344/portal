import { configService } from '../../../../cache-common/ConfigService';

import { REGEXP } from '../../constants';
import { findDataEntriesByValue } from '../../domain/filters';
import { getConnectionTypeByName, getInvocation } from '../../domain/updates';
import ducksRepository from '../../repositories/ducks';
import { log } from '../../services/logger';
import nftsRepository from '../../repositories/nfts';
import { adaptAnimalRepository } from '../../utils/adaptAnimalRepository';
import type { ParsedTransaction } from '../../types';

const DUCK_HOUSE_DAPP_ADDRESS = configService.getValue('DUCK_HOUSE_DAPP_ADDRESS');
const MEGA_DUCK_HOUSE_DAPP_ADDRESS = configService.getValue('MEGA_DUCK_HOUSE_DAPP_ADDRESS');
const LEGACY_DUCK_HOUSE_DAPP_ADDRESS = configService.getValue('LEGACY_DUCK_HOUSE_DAPP_ADDRESS');
const LEGACY_MEGA_DUCK_HOUSE_DAPP_ADDRESS = configService.getValue('LEGACY_MEGA_DUCK_HOUSE_DAPP_ADDRESS');
const WEARABLES_DAPP_ADDRESS = configService.getValue('WEARABLES_DAPP_ADDRESS');
const XMAS_STBLE_DAPP_ADDRESS = configService.getValue('XMAS_STBLE_DAPP_ADDRESS');

const processNftConnections = async (transactions: ParsedTransaction[]) => {
    for (const transaction of transactions) {
        if (!transaction.invokeMethod) {
            continue;
        }

        const ifInvokedBy = getInvocation(transaction.invokeMethod);

        try {
            await ifInvokedBy(DUCK_HOUSE_DAPP_ADDRESS, MEGA_DUCK_HOUSE_DAPP_ADDRESS, XMAS_STBLE_DAPP_ADDRESS)
                .methods('stakeDuck')
                .then(async ({ args, payments }) => {
                    const [assetId] = args as [string];
                    const [{ assetId: animalId }] = payments;

                    await ducksRepository.upsertConnection({
                        assetId,
                        animalId,
                        type: 'HOUSE',
                        connectedAt: transaction.timestamp,
                    });
                });

            await ifInvokedBy(DUCK_HOUSE_DAPP_ADDRESS, MEGA_DUCK_HOUSE_DAPP_ADDRESS, XMAS_STBLE_DAPP_ADDRESS)
                .methods('unstakeDuck')
                .then(async ({ args }) => {
                    const [duckId] = args as [string];

                    await ducksRepository.removeConnection({ animalId: duckId, type: 'HOUSE' });
                });
            await ifInvokedBy(LEGACY_DUCK_HOUSE_DAPP_ADDRESS, LEGACY_MEGA_DUCK_HOUSE_DAPP_ADDRESS)
                .methods('stakeDuck')
                .then(async ({ args, payments }) => {
                    const [assetId] = args as [string];
                    const [{ assetId: animalId }] = payments;

                    await ducksRepository.upsertConnection({
                        assetId,
                        animalId,
                        type: 'HOUSE',
                        connectedAt: transaction.timestamp,
                    });
                });

            await ifInvokedBy(LEGACY_DUCK_HOUSE_DAPP_ADDRESS, LEGACY_MEGA_DUCK_HOUSE_DAPP_ADDRESS)
                .methods('unstakeDuck')
                .then(async ({ args }) => {
                    const [duckId] = args as [string];

                    await ducksRepository.removeConnection({ animalId: duckId, type: 'HOUSE' });
                });

            await ifInvokedBy(WEARABLES_DAPP_ADDRESS)
                .methods('wearItemToDuck')
                .then(async ({ payments }) => {
                    const [{ assetId: animalId }, { assetId }] = payments;
                    const { key } = findDataEntriesByValue(assetId, transaction.stateUpdates.dataEntries);
                    const [, , artefactName] = key.match(REGEXP.ITEM.WORN);
                    const type = (await nftsRepository.getNftByAssetId(animalId)).type;
                    const { repository } = adaptAnimalRepository(type);

                    await repository.upsertConnection({
                        assetId,
                        animalId,
                        type: getConnectionTypeByName(artefactName),
                        connectedAt: transaction.timestamp,
                    });
                });

            await ifInvokedBy(WEARABLES_DAPP_ADDRESS)
                .methods('wearXItemsToDuck')
                .then(async ({ payments }) => {
                    const [{ assetId: animalId }, ...items] = payments;
                    for (const { assetId } of items) {
                        const { key } = findDataEntriesByValue(assetId, transaction.stateUpdates.dataEntries);
                        const [, , artefactName] = key.match(REGEXP.ITEM.WORN);
                        const type = (await nftsRepository.getNftByAssetId(animalId)).type;
                        const { repository } = adaptAnimalRepository(type);

                        await repository.upsertConnection({
                            assetId,
                            animalId,
                            type: getConnectionTypeByName(artefactName),
                            connectedAt: transaction.timestamp,
                        });
                    }
                });

            await ifInvokedBy(WEARABLES_DAPP_ADDRESS)
                .methods('removeItemFromDuck')
                .then(async ({ args, payments }) => {
                    const [burnItem, artefactName] = args;
                    const [{ assetId: animalId }] = payments;
                    const type = (await nftsRepository.getNftByAssetId(animalId)).type;
                    const { repository } = adaptAnimalRepository(type);

                    await repository.removeConnection({
                        animalId,
                        type: getConnectionTypeByName(artefactName.toString()),
                    });
                });
        } catch (e) {
            log('––––––––––––––––––––––[ERROR IN NFT CONNECTIONS PROCESSOR]––––––––––––––––––––––');
            log(e);
            log('transaction: ', transaction.id);
            log('––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––––');
            throw e;
        }
    }
};

export default processNftConnections;
