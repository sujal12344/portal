import caninesRepository from '../../repositories/canine';
import ducklingsRepository from '../../repositories/ducklings';
import ducksRepository from '../../repositories/ducks';
import eaglesRepository from '../../repositories/eagles';
import felinesRepository from '../../repositories/feline';
import mutantsRepository from '../../repositories/mutants';
import nftsRepository from '../../repositories/nfts';
import turtlesRepository from '../../repositories/turtles';

const batchRemoveNft = async (assetsIds: string[]): Promise<void> => {
    console.log('Removing nfts in batch');
    await ducksRepository.batchRemove(assetsIds);
    await nftsRepository.batchRemove(assetsIds);
    await ducklingsRepository.batchRemove(assetsIds);
    await turtlesRepository.batchRemove(assetsIds);
    await mutantsRepository.batchRemove(assetsIds);
    await caninesRepository.batchRemove(assetsIds);
    await felinesRepository.batchRemove(assetsIds);
    await eaglesRepository.batchRemove(assetsIds);

    return;
};

export default batchRemoveNft;
