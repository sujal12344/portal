const setAnimalParentingRelations = async (parents: assetId[], child: assetId, repository) => {
    for (const assetId of parents) {
        await repository.setParentingRelations(assetId, child);
    }
};

export default setAnimalParentingRelations;
