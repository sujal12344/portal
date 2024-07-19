import { CANINE_COLORS, CANINE_CURRENT_GENESIS } from '$shared/constants/canines';

import caninesService from '$/services/api/canines/instance';

// eslint-disable-next-line import/prefer-default-export
export const cardsData = CANINE_CURRENT_GENESIS.map((gene, i) => ({
    gene,
    name: caninesService.getAnimalNameFromGene(gene),
    img: caninesService.getImageByGenotype(gene),
    background: `#${Object.values(CANINE_COLORS)[i]}`,
}));
