import { Nft } from '../../../../cache-common/models';
import ducksRepository from '../../repositories/ducks';
import mutantsRepository from '../../repositories/mutants';
import nftsRepository from '../../repositories/nfts';
import turtlesRepository from '../../repositories/turtles';

export const typeHandle = {
    DUCK: ducksRepository.updateMutantOffspring,
    TRTL: turtlesRepository.updateMutantOffspring,
};

export const updateParentsAnimals = async (offspring: string, parents: string[]) => {
    const parentsDetails = await Promise.all<Nft>(parents.map((parent) => nftsRepository.getNftByAssetId(parent)));

    const parentsWithType = parentsDetails.map((parent) => {
        return {
            assetId: parent.assetId,
            type: parent.type,
        };
    });

    await Promise.all<Nft>(parentsWithType.map((item) => typeHandle[item.type](offspring, item.assetId)));
};
