import turtlesRepository from '../../repositories/turtles';

const setTurtlesParentingRelations = async (parents: assetId[], child: assetId) => {
    for (const assetId of parents) {
        await turtlesRepository.setParentingRelations(assetId, child);
    }
};

export default setTurtlesParentingRelations;
