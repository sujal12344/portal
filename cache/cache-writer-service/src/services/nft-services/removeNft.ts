import ducksRepository from '../../repositories/ducks';
import nftsRepository from '../../repositories/nfts';
import itemsRepository from '../../repositories/items';
import localCache from '../local-cache';

const removeNft = async (assetId: string): Promise<void> => {
    await ducksRepository.removeOne(assetId);
    await nftsRepository.removeOne(assetId);
    await itemsRepository.removeOne(assetId);

    localCache.removeNft(assetId);
};

export default removeNft;
