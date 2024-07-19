import { CANINE_CURRENT_GENESIS } from '$shared/constants/canines';

import caninesService from '$/services/api/canines/instance';

const COLORS = ['#dff5ba', '#B9B9B9', '#f2a481', '#F6EDA7'];

// eslint-disable-next-line import/prefer-default-export
export const cardsData = CANINE_CURRENT_GENESIS.map((gene, i) => ({
    gene,
    name: caninesService.getAnimalNameFromGene(gene),
    img: caninesService.getImageByGenotype(gene),
    background: COLORS[i],
}));
