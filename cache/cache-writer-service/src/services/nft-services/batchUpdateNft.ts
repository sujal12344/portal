import caninesRepository from '../../repositories/canine';
import ducklingsRepository from '../../repositories/ducklings';
import ducksRepository from '../../repositories/ducks';
import eaglesRepository from '../../repositories/eagles';
import felinesRepository from '../../repositories/feline';
import mutantsRepository from '../../repositories/mutants';
import nftsRepository from '../../repositories/nfts';
import turtlesRepository from '../../repositories/turtles';

const batchUpdateNft = async (assetsIds: string[]): Promise<void> => {
    await ducksRepository.addCleaningCheck(assetsIds);
    await nftsRepository.addCleaningCheck(assetsIds);
    await ducklingsRepository.addCleaningCheck(assetsIds);
    await turtlesRepository.addCleaningCheck(assetsIds);
    await mutantsRepository.addCleaningCheck(assetsIds);
    await caninesRepository.addCleaningCheck(assetsIds);
    await felinesRepository.addCleaningCheck(assetsIds);
    await eaglesRepository.addCleaningCheck(assetsIds);

    return;
};

export default batchUpdateNft;
