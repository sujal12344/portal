import { duckHouseService, megaDuckHouseService, xmasStbleService } from '$/services/api/duck-houses';
import { IArtefactV2 } from '$shared/types/items';

const maxAmountHouse = (artefact: IArtefactV2) => {
    if (artefact.name === 'ART-HOUSE') {
        return duckHouseService.getMaxAmount();
    }
    if (artefact.name === 'ART-XMAS_STBLE') {
        return xmasStbleService.getMaxAmount();
    }
    return megaDuckHouseService.getMaxAmount();
};
export default maxAmountHouse;
