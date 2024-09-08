import ducksRepository from '../../repositories/ducks';
import nftsRepository from '../../repositories/nfts';
import ducklingsRepository from '../../repositories/ducklings';
import turtlesRepository from '../../repositories/turtles';
import { CanineProps, DucklingsProps, DuckProps, FelineProps, Nft, TurtleProps } from '../../../../cache-common/models';
import calculateNFTCleaningDate from '../../utils/calculateCleaningDate';
import felinesRepository from '../../repositories/feline';
import caninesRepository from '../../repositories/canine';

const getAllNfts = async (): Promise<{
    ducks: DuckProps[];
    nfts: Nft[];
    ducklings: DucklingsProps[];
    turtles: TurtleProps[];
    canines: CanineProps[];
    felines: FelineProps[];
}> => {
    const threeDaysAgo = calculateNFTCleaningDate();
    const filter = {
        $or: [{ cleaningCheckDate: { $exists: false } }, { cleaningCheckDate: { $lt: threeDaysAgo } }],
    };

    const ducks = await ducksRepository.getAllDuckProps(filter);
    const nfts = await nftsRepository.getAllNftProps(filter);
    const ducklings = await ducklingsRepository.getAllDucklingsProps(filter);
    const turtles = await turtlesRepository.getAllTurtlesProps(filter);
    const canines = await caninesRepository.getAllCaninesProps(filter);
    const felines = await felinesRepository.getAllFelinesProps(filter);

    return { ducks, nfts, ducklings, turtles, canines, felines };
};

export default getAllNfts;
