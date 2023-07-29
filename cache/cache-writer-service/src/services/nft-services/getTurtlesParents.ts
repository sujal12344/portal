import { configService } from '../../../../cache-common/ConfigService';

import type { ParsedTransaction } from '../../types';
import { getIssuedAssets } from '../../domain/nfts';
import localCache from '../local-cache';
import dataStateRepository from '../../repositories/data-state';

const TURTLES_BREEDER_DAPP_ADDRESS = configService.getValue('TURTLES_BREEDER_DAPP_ADDRESS');

const getTurtlesParents = async (transaction: ParsedTransaction, startHatchingTxId: string | null) => {
    const [{ assetId: child }] = getIssuedAssets(transaction);

    const parents = transaction.stateUpdates.balances
        .filter(
            ({ before, assetId }) =>
                before == 0 &&
                assetId !== child &&
                localCache.isKnownNft(assetId) &&
                localCache.getNftNameByAssetId(assetId).startsWith('TRTL-'),
        )
        .map(({ assetId }) => assetId);

    if (parents.length === 0) {
        const keys = await dataStateRepository.getByKeys(
            TURTLES_BREEDER_DAPP_ADDRESS,
            `inittx_${startHatchingTxId}_parent1`,
            `inittx_${startHatchingTxId}_parent2`,
        );
        keys.forEach(({ value }) => parents.push(value));
    }

    return parents;
};

export default getTurtlesParents;
