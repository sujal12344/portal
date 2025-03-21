import { Nft } from '../../../../cache-common/models';
import { AnimalPrefixes } from '../../../../cache-common/types';
import mutantsRepository from '../../repositories/mutants';
import nftsRepository from '../../repositories/nfts';
import { AnimalsRepository } from '../../types';
import { adaptAnimalRepository } from '../../utils/adaptAnimalRepository';

export const updateParentsAnimals = async (offspring: string, parents: string[]) => {
    const parentsDetails = await Promise.all<Nft>(parents.map((parent) => nftsRepository.getNftByAssetId(parent)));

    const parentsWithType = parentsDetails.map((parent) => {
        return {
            assetId: parent.assetId,
            type: parent.type,
        };
    });
    parentsWithType.map(async (parent) => {
        const repository = adaptAnimalRepository(parent.type as AnimalPrefixes);

        await Promise.all([
            (repository.repository as Exclude<AnimalsRepository, typeof mutantsRepository>).updateMutantOffspring(
                offspring,
                parent.assetId,
            ),
        ]);
    });
};
