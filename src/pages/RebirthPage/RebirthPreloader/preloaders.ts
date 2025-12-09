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

const duckWWWWWWWP = artefactService.getItemImage('DUCK-WWWWWWWP');
const ducklingImg = artefactService.getItemImage('BABY-DUCKLING');
const duckFFFFFFFF = artefactService.getItemImage('DUCK-FFFFFFFF');
const duckDDDDDDDD = artefactService.getItemImage('DUCK-DDDDDDDD');
const duckEEEEEEEE = artefactService.getItemImage('DUCK-EEEEEEEE');

const ducksPreloaders = [perchG, duckWWWWWWWP, perchY, ducklingImg, duckFFFFFFFF, duckDDDDDDDD, duckEEEEEEEE, perchB];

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
