import { EAGLE_COLORS, EAGLE_CURRENT_GENESIS } from '$shared/constants/eagles';

import eaglesService from '$/services/api/eagles/instance';

export const cardsData = EAGLE_CURRENT_GENESIS.map((gene, i) => ({
    gene,
    name: eaglesService.getAnimalNameFromGene(gene),
    img: eaglesService.getImageByGenotype(gene),
    background: `#${Object.values(EAGLE_COLORS)[i]}`,
}));
