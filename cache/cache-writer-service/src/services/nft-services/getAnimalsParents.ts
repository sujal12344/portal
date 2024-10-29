import { getIssuedAssets } from '../../domain/nfts';
import dataStateRepository from '../../repositories/data-state';
import type { ParsedTransaction } from '../../types';
import localCache from '../local-cache';

const getAnimalsParents = async (
    transaction: ParsedTransaction,
    startHatchingTxId: string | null,
    dapp: string,
    animal: string,
) => {
    const [{ assetId: child }] = getIssuedAssets(transaction);

    const parents = transaction.stateUpdates.balances
        .filter(
            ({ before, assetId }) =>
                before == 0 &&
                assetId !== child &&
                localCache.isKnownNft(assetId) &&
                localCache.getNftNameByAssetId(assetId).startsWith(`${animal}-`),
        )
        .map(({ assetId }) => assetId);

    if (parents.length === 0) {
        const keys = await dataStateRepository.getByKeys(
            dapp,
            `inittx_${startHatchingTxId}_parent1`,
            `inittx_${startHatchingTxId}_parent2`,
        );
        keys.forEach(({ value }) => parents.push(value));
    }

    return parents;
};

export default getAnimalsParents;
