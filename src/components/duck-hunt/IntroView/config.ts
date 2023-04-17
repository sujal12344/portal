import { shuffle } from '$/utils/arrays';

import bg0 from './assets/0-progressive.jpg';
import bg1 from './assets/1-progressive.jpg';
import bg2 from './assets/2-progressive.jpg';
import bg3 from './assets/3-progressive.jpg';
import bg4 from './assets/4-progressive.jpg';
import bg5 from './assets/5-progressive.jpg';
import bg6 from './assets/6-progressive.jpg';

const backgrounds = [bg0, bg1, bg2, bg3, bg4, bg5, bg6];

const generateBackgroundQueue = (): string[] => shuffle(backgrounds);

export default generateBackgroundQueue;
