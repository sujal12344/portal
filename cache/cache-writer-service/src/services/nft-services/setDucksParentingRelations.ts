import ducksRepository from '../../repositories/ducks';

const setDucksParentingRelations = async (parents: assetId[], child: assetId) => {
    for (const assetId of parents) {
        await ducksRepository.setParentingRelations(assetId, child);
    }
};

export default setDucksParentingRelations;
