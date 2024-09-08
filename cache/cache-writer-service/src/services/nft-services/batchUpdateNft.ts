import ducksRepository from '../../repositories/ducks';
import nftsRepository from '../../repositories/nfts';
import ducklingsRepository from '../../repositories/ducklings';
import turtlesRepository from '../../repositories/turtles';
import caninesRepository from '../../repositories/canine';
import felinesRepository from '../../repositories/feline';

const batchUpdateNft = async (assetsIds: string[]): Promise<void> => {
    await ducksRepository.addCleaningCheck(assetsIds);
    await nftsRepository.addCleaningCheck(assetsIds);
    await ducklingsRepository.addCleaningCheck(assetsIds);
    await turtlesRepository.addCleaningCheck(assetsIds);
    await caninesRepository.addCleaningCheck(assetsIds);
    await felinesRepository.addCleaningCheck(assetsIds);

    return;
};

export default batchUpdateNft;
