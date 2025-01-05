import { CURRENT_GENESIS, DUCK_COLORS } from '$shared/constants';

import ducksService from '$/services/api/ducks';

export const cardsData = CURRENT_GENESIS.map((gene, i) => ({
    gene,
    name: ducksService.getDuckNameFromGene(gene),
    img: ducksService.getImageByGenotype(gene),
    background: `#${Object.values(DUCK_COLORS)[i]}`,
}));
