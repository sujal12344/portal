import ducksRepository from '../../repositories/ducks';
import nftsRepository from '../../repositories/nfts';
import ducklingsRepository from '../../repositories/ducklings';
import turtlesRepository from '../../repositories/turtles';
import { DucklingsProps, DuckProps, Nft, TurtleProps } from '../../../../cache-common/models';

const batchRemoveNft = async (assetsIds: string[]): Promise<void> => {
    console.log('Removing nfts in batch');
    const ducks = await ducksRepository.batchRemove(assetsIds);
    const nfts = await nftsRepository.batchRemove(assetsIds);
    const ducklings = await ducklingsRepository.batchRemove(assetsIds);
    const turtles = await turtlesRepository.batchRemove(assetsIds);

    return;
};

export default batchRemoveNft;
