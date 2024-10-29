import { configService } from '../../../../cache-common/ConfigService';

import { getIssuedAssets } from '../../domain/nfts';
import dataStateRepository from '../../repositories/data-state';
import type { ParsedTransaction } from '../../types';
import localCache from '../local-cache';

const MUTANT_BREEDING_DAPP_ADDRESS = configService.getValue('MUTANT_BREEDING_DAPP_ADDRESS');

const getMutantsParents = async (transaction: ParsedTransaction, startHatchingTxId: string | null) => {
    const [{ assetId: child }] = getIssuedAssets(transaction);

    const parents = transaction.stateUpdates.balances
        .filter(
            ({ before, assetId }) =>
                before == 0 &&
                assetId !== child &&
                localCache.isKnownNft(assetId) &&
                localCache.getNftNameByAssetId(assetId).startsWith('MTNT-'),
        )
        .map(({ assetId }) => assetId);

    if (parents.length === 0) {
        const keys = await dataStateRepository.getByKeys(
            MUTANT_BREEDING_DAPP_ADDRESS,
            `inittx_${startHatchingTxId}_parent1`,
            `inittx_${startHatchingTxId}_parent2`,
        );
        keys.forEach(({ value }) => parents.push(value));
    }

    return parents;
};

export default getMutantsParents;
