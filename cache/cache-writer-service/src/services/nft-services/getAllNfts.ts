import ducksRepository from '../../repositories/ducks';
import nftsRepository from '../../repositories/nfts';
import ducklingsRepository from '../../repositories/ducklings';
import turtlesRepository from '../../repositories/turtles';
import { DucklingsProps, DuckProps, Nft, TurtleProps } from '../../../../cache-common/models';
import calculateNFTCleaningDate from '../../utils/calculateCleaningDate';

const getAllNfts = async (): Promise<{
    ducks: DuckProps[];
    nfts: Nft[];
    ducklings: DucklingsProps[];
    turtles: TurtleProps[];
}> => {
    const threeDaysAgo = calculateNFTCleaningDate();
    const filter = {
        $or: [{ cleaningCheckDate: { $exists: false } }, { cleaningCheckDate: { $lt: threeDaysAgo } }],
    };

    const ducks = await ducksRepository.getAllDuckProps(filter);
    const nfts = await nftsRepository.getAllNftProps(filter);
    const ducklings = await ducklingsRepository.getAllDucklingsProps(filter);
    const turtles = await turtlesRepository.getAllTurtlesProps(filter);

    return { ducks, nfts, ducklings, turtles };
};

export default getAllNfts;
