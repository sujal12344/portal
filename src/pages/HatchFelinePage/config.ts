import { FELINE_COLORS, FELINE_CURRENT_GENESIS } from '$shared/constants/felines';

import felinesService from '$/services/api/felines/instance';

// eslint-disable-next-line import/prefer-default-export
export const cardsData = FELINE_CURRENT_GENESIS.map((gene, i) => ({
    gene,
    name: felinesService.getAnimalNameFromGene(gene),
    img: felinesService.getImageByGenotype(gene),
    background: `#${Object.values(FELINE_COLORS)[i]}`,
}));
