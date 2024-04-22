import { configService } from '../../../../cache-common/ConfigService';

import type { ParsedTransaction } from '../../types';
import { REGEXP } from '../../constants';
import { getConnectionTypeByName, getInvocation } from '../../domain/updates';
import ducksRepository from '../../repositories/ducks';
import { findDataEntriesByValue } from '../../domain/filters';
import { log } from '../../services/logger';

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
                    const [{ assetId: duckId }] = payments;

                    await ducksRepository.upsertDuckConnection({
                        assetId,
                        duckId,
                        type: 'HOUSE',
                        connectedAt: transaction.timestamp,
                    });
                });

            await ifInvokedBy(DUCK_HOUSE_DAPP_ADDRESS, MEGA_DUCK_HOUSE_DAPP_ADDRESS, XMAS_STBLE_DAPP_ADDRESS)
                .methods('unstakeDuck')
                .then(async ({ args }) => {
                    const [duckId] = args as [string];

                    await ducksRepository.removeConnection({ duckId, type: 'HOUSE' });
                });
            await ifInvokedBy(LEGACY_DUCK_HOUSE_DAPP_ADDRESS, LEGACY_MEGA_DUCK_HOUSE_DAPP_ADDRESS)
                .methods('stakeDuck')
                .then(async ({ args, payments }) => {
                    const [assetId] = args as [string];
                    const [{ assetId: duckId }] = payments;

                    await ducksRepository.upsertDuckConnection({
                        assetId,
                        duckId,
                        type: 'HOUSE',
                        connectedAt: transaction.timestamp,
                    });
                });

            await ifInvokedBy(LEGACY_DUCK_HOUSE_DAPP_ADDRESS, LEGACY_MEGA_DUCK_HOUSE_DAPP_ADDRESS)
                .methods('unstakeDuck')
                .then(async ({ args }) => {
                    const [duckId] = args as [string];

                    await ducksRepository.removeConnection({ duckId, type: 'HOUSE' });
                });

            await ifInvokedBy(WEARABLES_DAPP_ADDRESS)
                .methods('wearItemToDuck')
                .then(async ({ payments }) => {
                    const [{ assetId: duckId }, { assetId }] = payments;
                    const { key } = findDataEntriesByValue(assetId, transaction.stateUpdates.dataEntries);
                    const [, , artefactName] = key.match(REGEXP.ITEM.WORN);

                    await ducksRepository.upsertDuckConnection({
                        assetId,
                        duckId,
                        type: getConnectionTypeByName(artefactName),
                        connectedAt: transaction.timestamp,
                    });
                });

            await ifInvokedBy(WEARABLES_DAPP_ADDRESS)
                .methods('wearXItemsToDuck')
                .then(async ({ payments }) => {
                    const [{ assetId: duckId }, ...items] = payments;

                    for (const { assetId } of items) {
                        const { key } = findDataEntriesByValue(assetId, transaction.stateUpdates.dataEntries);
                        const [, , artefactName] = key.match(REGEXP.ITEM.WORN);
                        await ducksRepository.upsertDuckConnection({
                            assetId,
                            duckId,
                            type: getConnectionTypeByName(artefactName),
                            connectedAt: transaction.timestamp,
                        });
                    }
                });

            await ifInvokedBy(WEARABLES_DAPP_ADDRESS)
                .methods('removeItemFromDuck')
                .then(async ({ args, payments }) => {
                    const [burnItem, artefactName] = args;
                    const [{ assetId: duckId }] = payments;

                    await ducksRepository.removeConnection({
                        duckId,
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
