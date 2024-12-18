import { configService } from '../../../../cache-common/ConfigService';
import { checkScriptInvocation } from '../../domain/updates';
import itemsRepository from '../../repositories/items';
import { ParsedTransaction } from '../../types';

const LOOT_BOXES_DAPP_ADDRESS = configService.getValue('LOOT_BOXES_DAPP_ADDRESS');

const processCraftNft = async (transactions: ParsedTransaction[]) => {
    for (const transaction of transactions) {
        const { sender, timestamp } = transaction;
        const hasInvocationOf = checkScriptInvocation(transaction.invokeMethod);

        if (hasInvocationOf(LOOT_BOXES_DAPP_ADDRESS).methods('instanMergeItem')) {
            try {
                const burnedItems: Array<{ assetId: string; name: string }> = [];
                let itemCreated = { assetId: '', name: '' };

                for (const item of transaction.stateUpdates.assets) {
                    if (item.after.volume === 0) {
                        burnedItems.push({
                            assetId: item.after.assetId,
                            name: item.after.name,
                        });
                    } else {
                        itemCreated = {
                            assetId: item.after.assetId,
                            name: item.after.name,
                        };
                    }
                }

                const mergedAt = new Date(timestamp);
                console.log('TRANSACTION FOUND', burnedItems, itemCreated, mergedAt, sender);

                await itemsRepository.saveMergedItems(burnedItems, itemCreated, mergedAt, sender);
            } catch (err) {
                console.error(`[PROCESS CRAFT NFT][ERROR]`, err);
            }
        }
    }
};

export default processCraftNft;
