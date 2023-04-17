import { ROUTES } from '$/constants';

import duckWars from './assets/duck-wars.png';
import metaRace from './assets/metarace.png';

const LINKS = [
    {
        imgSrc: duckWars,
        link: ROUTES.FIGHT,
    },
    {
        imgSrc: metaRace,
        link: ROUTES.METARACE,
    },
];

export default LINKS;
