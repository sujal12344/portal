import artefactService from '$/services/api/artefact';

const dockingA = artefactService.getStakingItemImage('dockings', 'A');
const dockingB = artefactService.getStakingItemImage('dockings', 'B');
const dockingD = artefactService.getStakingItemImage('dockings', 'D');
const beachD = artefactService.getStakingItemImage('beaches', 'D');
const beachG = artefactService.getStakingItemImage('beaches', 'G');
const beachR = artefactService.getStakingItemImage('beaches', 'R');
const perchG = artefactService.getStakingItemImage('perches', 'G');
const perchB = artefactService.getStakingItemImage('perches', 'B');
const perchY = artefactService.getStakingItemImage('perches', 'Y');
const feedLimit5Img = artefactService.getItemImage('ART-FEED5');
const feedLimit10Img = artefactService.getItemImage('ART-FEED10');
const feedLimit15Img = artefactService.getItemImage('ART-FEED15');
const potion = artefactService.getItemImage('ART-POTION');
const fireTail = artefactService.getItemImage('ART-FIRE_TAIL');
const fireSword = artefactService.getItemImage('ART-FIRE_SWORD');
const freeGene = artefactService.getItemImage('ART-FREEGENE');
const fixGene = artefactService.getItemImage('ART-FIXGENE');
const mutariumD = artefactService.getStakingItemImage('mutariums', 'D');

export const ducksPreloaders = [
    perchG,
    'https://wavesducks.com/api/v1/ducks/WWWWWWWP.svg',
    perchY,
    'https://wavesducks.com/ducks/duckling.svg',
    'https://wavesducks.com/api/v1/ducks/FFFFFFFF.svg',
    'https://wavesducks.com/api/v1/ducks/DDDDDDDD.svg',
    'https://wavesducks.com/api/v1/ducks/EEEEEEEE.svg',
    perchB,
];

export const turtlesPreloaders = [
    beachD,
    beachG,
    beachR,
    fireTail,
    fireSword,
    feedLimit15Img,
    feedLimit10Img,
    feedLimit5Img,
];

export const caninesPreloaders = [dockingA, dockingB, mutariumD, dockingD, potion, freeGene, fixGene, feedLimit15Img];

export const preloaders = {
    'rebirth-duck': ducksPreloaders,
    'rebirth-turtle': turtlesPreloaders,
    'rebirth-canine': caninesPreloaders,
};
