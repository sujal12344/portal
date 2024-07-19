import { FELINE_CURRENT_GENESIS } from '$shared/constants/felines';

import felinesService from '$/services/api/felines/instance';

const COLORS = ['#dff5ba', '#B9B9B9', '#f2a481', '#F6EDA7'];

// eslint-disable-next-line import/prefer-default-export
export const cardsData = FELINE_CURRENT_GENESIS.map((gene, i) => ({
    gene,
    name: felinesService.getAnimalNameFromGene(gene),
    img: felinesService.getImageByGenotype(gene),
    background: COLORS[i],
}));
