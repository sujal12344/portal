import ducksRepository from '../../repositories/ducks';
import nftsRepository from '../../repositories/nfts';
import ducklingsRepository from '../../repositories/ducklings';
import turtlesRepository from '../../repositories/turtles';
import { DucklingsProps, DuckProps, Nft, TurtleProps } from '../../../../cache-common/models';
import caninesRepository from '../../repositories/canine';
import felinesRepository from '../../repositories/feline';

const batchRemoveNft = async (assetsIds: string[]): Promise<void> => {
    console.log('Removing nfts in batch');
    const ducks = await ducksRepository.batchRemove(assetsIds);
    const nfts = await nftsRepository.batchRemove(assetsIds);
    const ducklings = await ducklingsRepository.batchRemove(assetsIds);
    const turtles = await turtlesRepository.batchRemove(assetsIds);
    const canines = await caninesRepository.batchRemove(assetsIds);
    const felines = await felinesRepository.batchRemove(assetsIds);

    return;
};

export default batchRemoveNft;
