import { BULL_COLORS, BULL_CURRENT_GENESIS } from '$shared/constants/bulls';

import bullsService from '$/services/api/bulls/instance';

export const cardsData = BULL_CURRENT_GENESIS.map((gene, i) => ({
    gene,
    name: bullsService.getAnimalNameFromGene(gene),
    img: bullsService.getImageByGenotype(gene),
    background: `#${Object.values(BULL_COLORS)[i]}`,
}));
