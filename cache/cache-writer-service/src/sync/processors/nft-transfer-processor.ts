import type { ParsedTransaction } from '../../types';
import nftsRepository from '../../repositories/nfts';
import localCache from '../../services/local-cache';
import { ALL_BOOSTERS, BoosterType } from '../../../../cache-common/types';
import boosterRepository from '../../repositories/boosters';

const processNftTransfers = async (transactions: ParsedTransaction[]) => {
    for (const transaction of transactions) {
        for (const { asset, to } of transaction.nftsTransfers.all()) {
            if (!localCache.isKnownNft(asset) || localCache.isStakingContract(to)) {
                continue;
            }
            localCache.transferNft(asset, to);
            await nftsRepository.setOwner(asset, to);
            await boosterRepository.setOwner(asset, to);
        }
    }
};

export default processNftTransfers;
