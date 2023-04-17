import { shuffle } from '$/utils/arrays';

import duck0 from './assets/duck-0.svg';
import duck1 from './assets/duck-1.svg';
import duck2 from './assets/duck-2.svg';
import duck3 from './assets/duck-3.svg';
import duckling0 from './assets/duckling-0.svg';
import duckling1 from './assets/duckling-1.svg';
import duckling2 from './assets/duckling-2.svg';
import duckling3 from './assets/duckling-3.svg';

const ducklings = [duckling0, duckling1, duckling2, duckling3];
const ducks = [duck0, duck1, duck2, duck3];
const empty = '';

const generateImagesQueue = (): string[] => shuffle(ducks).flatMap((duck) => [...ducklings, duck, empty]);

export default generateImagesQueue;
