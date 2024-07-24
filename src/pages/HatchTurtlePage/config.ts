import { TURTLE_COLORS, TURTLE_CURRENT_GENESIS } from '$shared/constants';

import turtlesService from '$/services/api/turtles';

// eslint-disable-next-line import/prefer-default-export
export const cardsData = TURTLE_CURRENT_GENESIS.map((gene, i) => ({
    gene,
    name: turtlesService.getAnimalNameFromGene(gene),
    img: turtlesService.getImageByGenotype(gene),
    background: `#${Object.values(TURTLE_COLORS)[i]}`,
}));
