import type { NftName } from '../../../../cache-common/types';

import { getDuckGeneration, getHighestGeneration, getNextGeneration } from '../../domain/ducks';
import ducklingsRepository from '../../repositories/ducklings';

const setDucksParentingRelations = async (parents: Array<{ assetId: duckId; name: NftName }>, child: ducklingId) => {
    if (parents.length === 0) {
        await ducklingsRepository.upsertProps(child, {
            parents: [],
            generation: 'G',
        });
        return;
    }
    const generations = parents.map(({ name }) => getDuckGeneration(name));
    const nextGeneration = getNextGeneration(getHighestGeneration(generations));

    await ducklingsRepository.upsertProps(child, {
        parents: parents.map(({ assetId }) => assetId),
        generation: nextGeneration,
    });
};

export default setDucksParentingRelations;
