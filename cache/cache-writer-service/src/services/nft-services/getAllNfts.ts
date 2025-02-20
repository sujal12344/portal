import { DucklingsProps, DuckProps, Nft, TurtleProps } from '../../../../cache-common/models';
import { AnimalProps } from '../../../../cache-common/models/animal-props';
import caninesRepository from '../../repositories/canine';
import ducklingsRepository from '../../repositories/ducklings';
import ducksRepository from '../../repositories/ducks';
import eaglesRepository from '../../repositories/eagles';
import felinesRepository from '../../repositories/feline';
import mutantsRepository from '../../repositories/mutants';
import nftsRepository from '../../repositories/nfts';
import turtlesRepository from '../../repositories/turtles';
import calculateNFTCleaningDate from '../../utils/calculateCleaningDate';

const getAllNfts = async (): Promise<{
    ducks: DuckProps[];
    nfts: Nft[];
    ducklings: DucklingsProps[];
    turtles: TurtleProps[];
    mutants: AnimalProps[];
    canines: AnimalProps[];
    felines: AnimalProps[];
    eagles: AnimalProps[];
}> => {
    const threeDaysAgo = calculateNFTCleaningDate();
    const filter = {
        $or: [{ cleaningCheckDate: { $exists: false } }, { cleaningCheckDate: { $lt: threeDaysAgo } }],
    };

    const ducks = await ducksRepository.getAllDuckProps(filter);
    const nfts = await nftsRepository.getAllNftProps(filter);
    const ducklings = await ducklingsRepository.getAllDucklingsProps(filter);
    const turtles = await turtlesRepository.getAllTurtlesProps(filter);
    const mutants = await mutantsRepository.getAllMutantsProps(filter);
    const canines = await caninesRepository.getAllCaninesProps(filter);
    const felines = await felinesRepository.getAllFelinesProps(filter);
    const eagles = await eaglesRepository.getAllEaglesProps(filter);

    return { ducks, nfts, ducklings, turtles, canines, felines, mutants, eagles };
};

export default getAllNfts;
