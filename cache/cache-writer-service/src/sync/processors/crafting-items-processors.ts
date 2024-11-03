import { configService } from '../../../../cache-common/ConfigService';
import { checkScriptInvocation } from '../../domain/updates';
import itemsRepository from '../../repositories/items';
import { ParsedTransaction } from '../../types';

const LOOT_BOXES_DAPP_ADDRESS = configService.getValue('LOOT_BOXES_DAPP_ADDRESS');

const processCraftNft = async (transactions: ParsedTransaction[]) => {
    for (const transaction of transactions) {
        const { nftsTransfers, sender, timestamp } = transaction;
        const hasInvocationOf = checkScriptInvocation(transaction.invokeMethod);

        if (hasInvocationOf(LOOT_BOXES_DAPP_ADDRESS).methods('instanMergeItem')) {
            const burnedItems: Array<{ assetId: string; name: string }> = [];
            const burnedItemsIds = transaction.nftsTransfers.fromAddress(sender);
            const itemCreatedId = transaction.nftsTransfers.toAddress(sender);
            let itemCreated = { assetId: itemCreatedId[0], name: '' };

            for (const item of transaction.stateUpdates.assets) {
                if (burnedItemsIds.includes(item.after.assetId)) {
                    burnedItems.push({
                        assetId: item.after.assetId,
                        name: item.after.name,
                    });
                }
                if (itemCreatedId.includes(item.after.assetId)) {
                    itemCreated.name = item.after.name;
                }
            }
            const mergedAt = new Date(timestamp);

            await itemsRepository.saveMergedItems(burnedItems, itemCreated, mergedAt, sender);
        }
    }
};

export default processCraftNft;
