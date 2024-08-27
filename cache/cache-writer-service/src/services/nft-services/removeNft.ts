import ducksRepository from '../../repositories/ducks';
import nftsRepository from '../../repositories/nfts';
import itemsRepository from '../../repositories/items';
import localCache from '../local-cache';
import boosterRepository from '../../repositories/boosters';
import caninesRepository from '../../repositories/canine';
import felinesRepository from '../../repositories/feline';

const removeNft = async (assetId: string): Promise<void> => {
    console.log('attempting to remove ' + assetId);
    await ducksRepository.removeOne(assetId);
    await nftsRepository.removeOne(assetId);
    await itemsRepository.removeOne(assetId);
    await boosterRepository.removeOne(assetId);
    await caninesRepository.removeOne(assetId);
    await felinesRepository.removeOne(assetId);

    localCache.removeNft(assetId);
};

export default removeNft;
