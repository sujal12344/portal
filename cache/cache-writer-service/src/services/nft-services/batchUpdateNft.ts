import ducksRepository from '../../repositories/ducks';
import nftsRepository from '../../repositories/nfts';
import ducklingsRepository from '../../repositories/ducklings';
import turtlesRepository from '../../repositories/turtles';

const batchUpdateNft = async (assetsIds: string[]): Promise<void> => {
    await ducksRepository.addCleaningCheck(assetsIds);
    await nftsRepository.addCleaningCheck(assetsIds);
    await ducklingsRepository.addCleaningCheck(assetsIds);
    await turtlesRepository.addCleaningCheck(assetsIds);

    return;
};

export default batchUpdateNft;
