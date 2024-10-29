import caninesRepository from '../../repositories/canine';
import ducklingsRepository from '../../repositories/ducklings';
import ducksRepository from '../../repositories/ducks';
import felinesRepository from '../../repositories/feline';
import mutantsRepository from '../../repositories/mutants';
import nftsRepository from '../../repositories/nfts';
import turtlesRepository from '../../repositories/turtles';

const batchRemoveNft = async (assetsIds: string[]): Promise<void> => {
    console.log('Removing nfts in batch');
    const ducks = await ducksRepository.batchRemove(assetsIds);
    const nfts = await nftsRepository.batchRemove(assetsIds);
    const ducklings = await ducklingsRepository.batchRemove(assetsIds);
    const turtles = await turtlesRepository.batchRemove(assetsIds);
    const mutants = await mutantsRepository.batchRemove(assetsIds);
    const canines = await caninesRepository.batchRemove(assetsIds);
    const felines = await felinesRepository.batchRemove(assetsIds);

    return;
};

export default batchRemoveNft;
