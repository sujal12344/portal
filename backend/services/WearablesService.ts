import type { ArtefactType, DuckConnections } from '$shared/types';
import type { WornArtefact } from '$shared/services/wearables/data-types';
import CacheMap from '$shared/structures/CacheMap';
import { WEARABLE_ITEMS } from '$shared/services/artefact';
import { getDataKeyPart } from '$shared/domain/contract-data';
import { toRecord } from '$shared/utils';
import { getItemGroupByType } from '$shared/domain/items';
import CommonWearablesService from '$shared/services/wearables';

import helperService from './HelperService';

class BackendWearablesService extends CommonWearablesService {
    helperService = helperService;

    protected wornArtefacts = new CacheMap<duckId, Promise<Array<`ART-${string}`>>>({ ttl: 360_000 });

    private isArtefact = (name: string): name is ArtefactType => name.includes('ART-');

    collect = (artefacts: string[]): DuckConnections => toRecord(artefacts.filter(this.isArtefact), getItemGroupByType);

    fetchWornArtefacts = (duckId: duckId): Promise<Array<`ART-${string}`>> => {
        return this.wornArtefacts.getOr(duckId, async () => {
            const artefacts = await this.fetchDataByKeys<WornArtefact>(
                WEARABLE_ITEMS.map((itemName) => `${duckId}_${itemName}`),
            );

            return artefacts.map(getDataKeyPart(1));
        });
    };

    fetchWornItems = async (duckId: duckId): Promise<DuckConnections> =>
        this.collect(await this.fetchWornArtefacts(duckId));
}

const wearablesService = new BackendWearablesService();

export default wearablesService;
