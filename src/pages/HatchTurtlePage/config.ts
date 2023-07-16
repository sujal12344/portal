import { TURTLE_CURRENT_GENESIS } from '$shared/constants';

import turtlesService from '$/services/api/turtles';

const COLORS = ['#dff5ba', '#B6D7E4', '#f2a481', '#F6EDA7'];

// eslint-disable-next-line import/prefer-default-export
export const cardsData = TURTLE_CURRENT_GENESIS.map((gene, i) => ({
    gene,
    name: turtlesService.getTurtleNameFromGene(gene),
    img: turtlesService.getImageByGenotype(gene),
    background: COLORS[i],
}));
