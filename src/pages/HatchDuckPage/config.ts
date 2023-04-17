import { CURRENT_GENESIS } from '$shared/constants';

import ducksService from '$/services/api/ducks';

const COLORS = ['#F6EDA7', '#B6D7E4', '#DFF5BA', '#F2A481'];

// eslint-disable-next-line import/prefer-default-export
export const cardsData = CURRENT_GENESIS.map((gene, i) => ({
    gene,
    name: ducksService.getDuckNameFromGene(gene),
    img: ducksService.getImageByGenotype(gene),
    background: COLORS[i],
}));
