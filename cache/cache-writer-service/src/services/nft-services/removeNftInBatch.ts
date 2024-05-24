import ducksRepository from '../../repositories/ducks';
import nftsRepository from '../../repositories/nfts';
import ducklingsRepository from '../../repositories/ducklings';
import turtlesRepository from '../../repositories/turtles';

const removeNftInBatch = async (
    { ducksIds, nftsIds, ducklingsIds }: { ducksIds: string[]; nftsIds: string[]; ducklingsIds: string[] },
    turtlesIds: string[],
): Promise<void> => {
    console.log('Removing nfts in batch');
    await ducksRepository.batchRemove(ducksIds);
    await nftsRepository.batchRemove(nftsIds);
    await ducklingsRepository.batchRemove(ducklingsIds);
    await turtlesRepository.batchRemove(turtlesIds);
};

export default removeNftInBatch;
