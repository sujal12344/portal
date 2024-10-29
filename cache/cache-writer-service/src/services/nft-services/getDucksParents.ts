import { configService } from '../../../../cache-common/ConfigService';

import { getIssuedAssets } from '../../domain/nfts';
import dataStateRepository from '../../repositories/data-state';
import ducklingsRepository from '../../repositories/ducklings';
import type { ParsedTransaction } from '../../types';
import localCache from '../local-cache';

const DUCK_BREEDER_DAPP_ADDRESS = configService.getValue('DUCK_BREEDER_DAPP_ADDRESS');

const getDucksParents = async (
    transaction: ParsedTransaction,
    startHatchingTxId: string | null,
    grownFrom: string | null,
) => {
    const [{ assetId: child }] = getIssuedAssets(transaction);

    const parents = transaction.stateUpdates.balances
        .filter(
            ({ before, assetId }) =>
                before == 0 &&
                assetId !== child &&
                localCache.isKnownNft(assetId) &&
                localCache.getNftNameByAssetId(assetId).startsWith('DUCK-'),
        )
        .map(({ assetId }) => assetId);

    if (parents.length === 0) {
        const keys = await dataStateRepository.getByKeys(
            DUCK_BREEDER_DAPP_ADDRESS,
            `inittx_${startHatchingTxId}_parent1`,
            `inittx_${startHatchingTxId}_parent2`,
        );
        keys.forEach(({ value }) => parents.push(value));
    }

    if (parents.length === 0) {
        const ducklingParents = await ducklingsRepository.getParents(grownFrom);
        ducklingParents.forEach((parent) => parents.push(parent));
    }

    return parents;
};

export default getDucksParents;
