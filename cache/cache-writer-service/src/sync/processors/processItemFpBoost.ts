import { configService } from '../../../../cache-common/ConfigService';
import itemsRepository from '../../repositories/items';

import type { ParsedTransaction } from '../../types';

const LOOT_BOXES_DAPP_ADDRESS = configService.getValue('LOOT_BOXES_DAPP_ADDRESS');

const processItemFpBoost = async (transactions: ParsedTransaction[]) => {
    for (const transaction of transactions) {
        if (transaction.sender === LOOT_BOXES_DAPP_ADDRESS && transaction.height === 3482292) {
            const boosters = transaction.stateUpdates.dataEntries.filter((data) => data.key.startsWith('boost_ART-'));
            if (boosters) {
                boosters.map(async (booster) => {
                    if (booster.key.includes('ART-XSCARF')) {
                        return itemsRepository.upsertItemsBooster({
                            name: booster.key.replace('boost_', ''),
                            value: 690, // doing it because on data-keys it is currently 0. But this doens't matter for this.
                        });
                    }

                    await itemsRepository.upsertItemsBooster({
                        name: booster.key.replace('boost_', ''),
                        value: Number(booster.value),
                    });
                });
            }
        }
    }
};

export default processItemFpBoost;
