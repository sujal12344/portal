import mutantsRepository from '../../repositories/mutants';

const setMutantsParentingRelations = async (parents: assetId[], child: assetId) => {
    for (const assetId of parents) {
        await mutantsRepository.setParentingRelations(assetId, child);
    }
};

export default setMutantsParentingRelations;
