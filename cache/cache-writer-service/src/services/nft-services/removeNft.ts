import boosterRepository from '../../repositories/boosters';
import caninesRepository from '../../repositories/canine';
import ducksRepository from '../../repositories/ducks';
import eaglesRepository from '../../repositories/eagles';
import felinesRepository from '../../repositories/feline';
import itemsRepository from '../../repositories/items';
import mutantsRepository from '../../repositories/mutants';
import nftsRepository from '../../repositories/nfts';
import turtlesRepository from '../../repositories/turtles';
import localCache from '../local-cache';

const removeNft = async (assetId: string): Promise<void> => {
    console.log('attempting to remove ' + assetId);
    await ducksRepository.removeOne(assetId);
    await nftsRepository.removeOne(assetId);
    await itemsRepository.removeOne(assetId);
    await boosterRepository.removeOne(assetId);
    await turtlesRepository.removeOne(assetId);
    await caninesRepository.removeOne(assetId);
    await felinesRepository.removeOne(assetId);
    await mutantsRepository.removeOne(assetId);
    await eaglesRepository.removeOne(assetId);

    localCache.removeNft(assetId);
};

export default removeNft;
