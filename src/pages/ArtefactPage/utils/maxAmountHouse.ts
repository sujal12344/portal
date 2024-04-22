import { IArtefact } from '$shared/types';

import { duckHouseService, megaDuckHouseService, xmasStbleService } from '$/services/api/duck-houses';

const maxAmountHouse = (artefact: IArtefact) => {
    if (artefact.type === 'ART-HOUSE') {
        return duckHouseService.getMaxAmount();
    }
    if (artefact.type === 'ART-XMAS_STBLE') {
        return xmasStbleService.getMaxAmount();
    }
    return megaDuckHouseService.getMaxAmount();
};
export default maxAmountHouse;
