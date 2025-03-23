import artefactService from '$/services/api/artefact';

const dockingA = artefactService.getStakingItemImage('dockings', 'A');
const dockingB = artefactService.getStakingItemImage('dockings', 'B');
const dockingD = artefactService.getStakingItemImage('dockings', 'D');
const battlegroundA = artefactService.getStakingItemImage('battlegrounds', 'A');
const battlegroundB = artefactService.getStakingItemImage('battlegrounds', 'B');
const battlegroundC = artefactService.getStakingItemImage('battlegrounds', 'C');
const beachD = artefactService.getStakingItemImage('beaches', 'D');
const beachG = artefactService.getStakingItemImage('beaches', 'G');
const beachR = artefactService.getStakingItemImage('beaches', 'R');
const perchG = artefactService.getStakingItemImage('perches', 'G');
const perchB = artefactService.getStakingItemImage('perches', 'B');
const perchY = artefactService.getStakingItemImage('perches', 'Y');
const garageA = artefactService.getStakingItemImage('garages', 'A');
const garageB = artefactService.getStakingItemImage('garages', 'B');
const garageC = artefactService.getStakingItemImage('garages', 'C');
const garageD = artefactService.getStakingItemImage('garages', 'D');
// const feedLimit5Img = artefactService.getItemImage('ART-FEED5');
// const feedLimit10Img = artefactService.getItemImage('ART-FEED10');
const feedLimit25Img = artefactService.getItemImage('ART-FEED25');
const candy = artefactService.getItemImage('ART-CNDY');
const feedLimit15Img = artefactService.getItemImage('ART-FEED15');
const feedLimit500Img = artefactService.getItemImage('ART-FEED500');
const xtree = artefactService.getItemImage('ART-XTREE');
const fireTail = artefactService.getItemImage('ART-FIRE_TAIL');
const fireSword = artefactService.getItemImage('ART-FIRE_SWORD');
const freeGene = artefactService.getItemImage('ART-FREEGENE');
const fixGene = artefactService.getItemImage('ART-FIXGENE');
const splittingMirror = artefactService.getItemImage('ART-MIRROR');
const mutariumD = artefactService.getStakingItemImage('mutariums', 'D');
const mutariumG = artefactService.getStakingItemImage('mutariums', 'G');
const imgGenesisFeliA = artefactService.getItemImage('FELI-AAAAAAAA-GG');
const imgGenesisEagleA = artefactService.getItemImage('EAGL-AAAAAAAA-GG');

const ducksPreloaders = [
    perchG,
    'https://wavesducks.com/api/v1/ducks/WWWWWWWP.svg',
    perchY,
    'https://wavesducks.com/ducks/duckling.svg',
    'https://wavesducks.com/api/v1/ducks/FFFFFFFF.svg',
    'https://wavesducks.com/api/v1/ducks/DDDDDDDD.svg',
    'https://wavesducks.com/api/v1/ducks/EEEEEEEE.svg',
    perchB,
];

const turtlesPreloaders = [beachD, beachG, beachR, fireTail, fireSword, feedLimit15Img, candy, feedLimit25Img];

const caninesPreloaders = [dockingA, dockingB, mutariumD, dockingD, xtree, freeGene, fixGene, feedLimit15Img];

const felinesPreloaders = [
    battlegroundA,
    battlegroundB,
    mutariumD,
    battlegroundC,
    feedLimit500Img,
    freeGene,
    fixGene,
    feedLimit15Img,
];

const eaglesPreloaders = [
    fixGene,
    freeGene,
    mutariumD,
    mutariumG,
    perchB,
    imgGenesisEagleA,
    imgGenesisFeliA,
    splittingMirror,
];

const preloaders = {
    'rebirth-duck': ducksPreloaders,
    'rebirth-turtle': turtlesPreloaders,
    'rebirth-canine': caninesPreloaders,
    'rebirth-feline': felinesPreloaders,
    'rebirth-eagle': eaglesPreloaders,
};

export default preloaders;
