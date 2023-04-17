import { configService } from '../../../../cache-common/ConfigService';

import type { LocalCacheDuckling, ParsedTransaction } from '../../types';
import { REGEXP } from '../../constants';
import ducklingsRepository from '../../repositories/ducklings';
import { processUpdates } from '../../domain/updates';
import { getKeyPart } from '../../domain/filters';

const BABY_DUCKS_DAPP_ADDRESS = configService.getValue('BABY_DUCKS_DAPP_ADDRESS');
const BREEDING_BABY_DUCKS_DAPP_ADDRESS = configService.getValue('BREEDING_BABY_DUCKS_DAPP_ADDRESS');

class DucklingsProcessor {
    private static _instance: DucklingsProcessor;

    static getInstance(): DucklingsProcessor {
        if (!DucklingsProcessor._instance) {
            DucklingsProcessor._instance = new DucklingsProcessor();
        }
        return DucklingsProcessor._instance;
    }

    private cache = new Map<string, LocalCacheDuckling>();
    private assetsByGrowTx = new Map<string, string>();
    private ready = false;

    async setup({ currentHeight }: { currentHeight: number }): Promise<void> {
        if (this.ready) {
            return;
        }
        const ducklings = await ducklingsRepository.getUntilHeight(currentHeight);
        ducklings.forEach(this.processNewDuckling);

        this.ready = true;
    }

    getAssetByGrowTx = (growTx: string): string | null => {
        return this.assetsByGrowTx.get(growTx) ?? null;
    };

    processNewDuckling = async (duckling: LocalCacheDuckling) => {
        this.cache.set(duckling.assetId, duckling);
        if (duckling.grownByTx) {
            this.assetsByGrowTx.set(duckling.grownByTx, duckling.assetId);
        }
    };

    processDucklingProps = async (transaction: ParsedTransaction) => {
        await processUpdates(
            transaction,
            [BABY_DUCKS_DAPP_ADDRESS, BREEDING_BABY_DUCKS_DAPP_ADDRESS],
            {
                level: { regexp: REGEXP.DUCKLING.LEVEL, getKey: getKeyPart(2) },
                grownByTx: { regexp: REGEXP.DUCKLING.GROWN, getKey: getKeyPart(2), getValue: () => transaction.id },
                generation: { regexp: REGEXP.DUCKLING.GENERATION, getKey: getKeyPart(2) },
                fedSpice: { regexp: REGEXP.DUCKLING.FED_SPICE, getKey: getKeyPart(2) },
                feedNeeded: { regexp: REGEXP.DUCKLING.FEED_NEEDED, getKey: getKeyPart(2) },
                blacklisted: { regexp: REGEXP.DUCKLING.BLACKLISTED, getKey: getKeyPart(2) },
                startPercentage: { regexp: REGEXP.DUCKLING.START_PERCENTAGE, getKey: getKeyPart(2) },
                issuedByFeedCall: { regexp: REGEXP.DUCKLING.ISSUED_BY_FEED_CALL, getKey: getKeyPart(2) },
            },
            (assetId, update) => {
                this.cache.set(assetId, { ...this.cache.get(assetId), ...update });
                if (update.grownByTx) {
                    this.assetsByGrowTx.set(update.grownByTx, assetId);
                }

                return ducklingsRepository.upsertProps(assetId, update);
            },
        );
    };
}

export default DucklingsProcessor;
