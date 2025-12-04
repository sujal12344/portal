import { AnimalType } from '$shared/types/animals';

import artefactService from '$/services/api/artefact';
import staticsService from '$/services/statics';
const compoundedPerches = '/img/assets/svg/perches/compounded-perches.png';
const compoundedDockings = '/img/assets/svg/canine-docking/compounded_dockings.png';
const compoundedBattlegrounds = '/img/assets/svg/feline-battleground/compounded_battlegrounds.png';
const compoundedGarages = '/img/assets/svg/garages/compounded_garages.png';
const compoundedBeaches = '/img/assets/svg/beaches/compounded_beaches.png';
const genesisCanines = '/img/assets/img/genesis_canines.png';
const genesisFelines = '/img/assets/img/genesis_felines.png';
const genesisEagles = '/img/assets/img/genesis_eagles.png';

type OutcomesProps = {
    title: string;
    img: string;
    chance?: string;
    newChance?: string;
    level?: number;
    size?: 'big' | 'bigger';
    code?: string;
};

const feedLimit5Img = artefactService.getItemImage('ART-FEED5');
const feedLimit10Img = artefactService.getItemImage('ART-FEED10');
const feedLimit15Img = artefactService.getItemImage('ART-FEED15');
const feedLimit20Img = artefactService.getItemImage('ART-FEED20');
const feedLimit25Img = artefactService.getItemImage('ART-FEED25');
const feedLimit50Img = artefactService.getItemImage('ART-FEED50');
const feedLimit100Img = artefactService.getItemImage('ART-FEED100');
const feedLimit500Img = artefactService.getItemImage('ART-FEED500');
const mutariumDImg = artefactService.getStakingItemImage('mutariums', 'D');
const mutariumGImg = artefactService.getStakingItemImage('mutariums', 'G');
const freeGene = artefactService.getItemImage('ART-FREEGENE');
const fixGene = artefactService.getItemImage('ART-FIXGENE');
const potion = artefactService.getItemImage('ART-POTION');
const fireShield = artefactService.getItemImage('ART-FIRE_SHIELD');
const fireTail = artefactService.getItemImage('ART-FIRE_TAIL');
const mirror = artefactService.getItemImage('ART-MIRROR');
const imgGenesis = staticsService.get('REBIRTH_OUTCOMES', 'GENESIS'); // genesis Ducks
const imgGenesisTurtle = staticsService.get('REBIRTH_OUTCOMES', 'GENESIS_TURTLE');
const vPerchR = artefactService.getStakingItemImage('vperches', 'R');
const vPerchG = artefactService.getStakingItemImage('vperches', 'G');
const vPerchB = artefactService.getStakingItemImage('vperches', 'B');
const vPerchY = artefactService.getStakingItemImage('vperches', 'Y');
const dockingA = artefactService.getStakingItemImage('dockings', 'A');
const dockingB = artefactService.getStakingItemImage('dockings', 'B');
const dockingC = artefactService.getStakingItemImage('dockings', 'C');
const dockingD = artefactService.getStakingItemImage('dockings', 'D');
const battlegroundA = artefactService.getStakingItemImage('battlegrounds', 'A');
const battlegroundB = artefactService.getStakingItemImage('battlegrounds', 'B');
const battlegroundC = artefactService.getStakingItemImage('battlegrounds', 'C');
const battlegroundD = artefactService.getStakingItemImage('battlegrounds', 'D');
const beachD = artefactService.getStakingItemImage('beaches', 'D');
const beachG = artefactService.getStakingItemImage('beaches', 'G');
const beachR = artefactService.getStakingItemImage('beaches', 'R');
const beachS = artefactService.getStakingItemImage('beaches', 'S');
const perchR = artefactService.getStakingItemImage('perches', 'R');
const perchG = artefactService.getStakingItemImage('perches', 'G');
const perchB = artefactService.getStakingItemImage('perches', 'B');
const perchY = artefactService.getStakingItemImage('perches', 'Y');
const garageA = artefactService.getStakingItemImage('garages', 'A');
const garageB = artefactService.getStakingItemImage('garages', 'B');
const garageC = artefactService.getStakingItemImage('garages', 'C');
const garageD = artefactService.getStakingItemImage('garages', 'D');

const rebirthOutcomesDucks: OutcomesProps[] = [
    {
        title: 'perch',
        img: compoundedPerches,
        chance: '40%',
    },
    {
        title: 'genesis_duck',
        img: imgGenesis,
        chance: '5%',
    },
    {
        title: 'genesis_turtle',
        img: imgGenesisTurtle,
        chance: '5%',
    },
    {
        title: 'art_free_gene',
        img: freeGene,
        chance: '2%',
    },
    {
        title: 'art_fix_gene',
        img: fixGene,
        chance: '2%',
    },
    {
        title: 'feed_5',
        img: feedLimit5Img,
        chance: '10%',
    },
    {
        title: 'feed_10',
        img: feedLimit10Img,
        chance: '7%',
    },
    {
        title: 'feed_15',
        img: feedLimit15Img,
        chance: '3%',
    },
    {
        title: 'feed_20',
        img: feedLimit20Img,
        chance: '3%',
    },
    {
        title: 'feed_25',
        img: feedLimit25Img,
        chance: '2%',
    },
    {
        title: 'feed_50',
        img: feedLimit50Img,
        chance: '2%',
    },
    {
        title: 'feed_100',
        img: feedLimit100Img,
        chance: '2%',
    },
    {
        title: 'duckling',
        img: 'ducks/ducklings/duckling-2.svg',
        chance: '4%',
        level: 20,
    },
    {
        title: 'duckling',
        img: 'ducks/ducklings/duckling-3.svg',
        chance: '5%',
        level: 40,
    },
    {
        title: 'art_potion',
        img: potion,
        chance: '2%',
    },
    {
        title: 'art_mutarium_d',
        img: mutariumDImg,
        chance: '3%',
    },
    {
        title: 'art_mutarium_g',
        img: mutariumGImg,
        chance: '3%',
    },
];
const rebirthOutcomesTurtles: OutcomesProps[] = [
    {
        title: 'beach',
        img: compoundedBeaches,
        chance: '20%',
    },
    {
        title: 'perch',
        img: compoundedPerches,
        chance: '8%',
    },
    {
        title: 'art_mutarium_d',
        img: mutariumDImg,
        chance: '4%',
    },
    {
        title: 'art_mutarium_g',
        img: mutariumGImg,
        chance: '8%',
    },
    {
        title: 'genesis_duck',
        img: imgGenesis,
        chance: '6%',
    },
    {
        title: 'genesis_turtle',
        img: imgGenesisTurtle,
        chance: '6%',
    },
    {
        title: 'art_free_gene',
        img: freeGene,
        chance: '2%',
    },
    {
        title: 'feed_5',
        img: feedLimit5Img,
        chance: '2%',
    },
    {
        title: 'feed_10',
        img: feedLimit10Img,
        chance: '20%',
    },
    {
        title: 'feed_15',
        img: feedLimit15Img,
        chance: '2%',
    },
    {
        title: 'feed_20',
        img: feedLimit20Img,
        chance: '2%',
    },
    {
        title: 'feed_25',
        img: feedLimit25Img,
        chance: '2%',
    },
    {
        title: 'feed_50',
        img: feedLimit50Img,
        chance: '2%',
    },
    {
        title: 'feed_100',
        img: feedLimit100Img,
        chance: '8%',
    },
    {
        title: 'art_fire_shield',
        img: fireShield,
        chance: '4%',
    },
    {
        title: 'art_fire_tail',
        img: fireTail,
        chance: '4%',
    },
];
const rebirthOutcomesCanines: OutcomesProps[] = [
    {
        title: 'docking',
        img: compoundedDockings,
        chance: '40%',
    },
    {
        title: 'genesis_canine',
        img: genesisCanines,
        chance: '5%',
    },
    {
        title: 'genesis_turtle',
        img: imgGenesisTurtle,
        chance: '5%',
    },
    {
        title: 'art_free_gene',
        img: freeGene,
        chance: '2%',
    },
    {
        title: 'art_fix_gene',
        img: fixGene,
        chance: '2%',
    },
    {
        title: 'feed_5',
        img: feedLimit5Img,
        chance: '10%',
    },
    {
        title: 'feed_10',
        img: feedLimit10Img,
        chance: '7%',
    },
    {
        title: 'feed_15',
        img: feedLimit15Img,
        chance: '3%',
    },
    {
        title: 'feed_20',
        img: feedLimit20Img,
        chance: '3%',
    },
    {
        title: 'feed_25',
        img: feedLimit25Img,
        chance: '2%',
    },
    {
        title: 'feed_50',
        img: feedLimit50Img,
        chance: '2%',
    },
    {
        title: 'feed_100',
        img: feedLimit100Img,
        chance: '2%',
    },
    {
        title: 'duckling',
        img: 'ducks/ducklings/duckling-2.svg',
        chance: '4%',
        level: 20,
    },
    {
        title: 'duckling',
        img: 'ducks/ducklings/duckling-3.svg',
        chance: '5%',
        level: 40,
    },
    {
        title: 'art_potion',
        img: potion,
        chance: '2%',
    },
    {
        title: 'art_mutarium_d',
        img: mutariumDImg,
        chance: '3%',
    },
    {
        title: 'art_mutarium_g',
        img: mutariumGImg,
        chance: '3%',
    },
];
const rebirthOutcomesFelines: OutcomesProps[] = [
    {
        title: 'battleground',
        img: compoundedBattlegrounds,
        chance: '40%',
    },
    {
        title: 'genesis_feline',
        img: genesisFelines,
        chance: '5%',
        size: 'big',
    },
    {
        title: 'genesis_turtle',
        img: imgGenesisTurtle,
        chance: '5%',
    },
    {
        title: 'art_free_gene',
        img: freeGene,
        chance: '2%',
    },
    {
        title: 'art_fix_gene',
        img: fixGene,
        chance: '2%',
    },
    {
        title: 'feed_5',
        img: feedLimit5Img,
        chance: '10%',
    },
    {
        title: 'feed_10',
        img: feedLimit10Img,
        chance: '7%',
    },
    {
        title: 'feed_15',
        img: feedLimit15Img,
        chance: '3%',
    },
    {
        title: 'feed_20',
        img: feedLimit20Img,
        chance: '3%',
    },
    {
        title: 'feed_25',
        img: feedLimit25Img,
        chance: '2%',
    },
    {
        title: 'feed_50',
        img: feedLimit50Img,
        chance: '2%',
    },
    {
        title: 'feed_100',
        img: feedLimit100Img,
        chance: '2%',
    },
    {
        title: 'feed_500',
        img: feedLimit500Img,
        chance: '2%',
    },
    {
        title: 'duckling',
        img: 'ducks/ducklings/duckling-2.svg',
        chance: '4%',
        level: 20,
    },
    {
        title: 'duckling',
        img: 'ducks/ducklings/duckling-3.svg',
        chance: '5%',
        level: 40,
    },
    {
        title: 'art_mutarium_d',
        img: mutariumDImg,
        chance: '3%',
    },
    {
        title: 'art_mutarium_g',
        img: mutariumGImg,
        chance: '3%',
    },
];

const rebirthOutcomesEagles: OutcomesProps[] = [
    {
        title: 'genesis_eagle',
        img: genesisEagles,
        chance: '30%',
        size: 'big',
    },
    {
        title: 'genesis_feline',
        img: genesisFelines,
        chance: '10%',
        size: 'big',
    },
    {
        title: 'garage',
        img: compoundedGarages,
        chance: '40%',
    },
    {
        title: 'art_mutarium_d',
        img: mutariumDImg,
        chance: '5%',
    },
    {
        title: 'art_mutarium_g',
        img: mutariumGImg,
        chance: '5%',
    },
    {
        title: 'art_fix_gene',
        img: fixGene,
        chance: '4%',
    },
    {
        title: 'art_free_gene',
        img: freeGene,
        chance: '4%',
    },
    {
        title: 'vperch',
        img: compoundedPerches,
        chance: '1%',
        size: 'big',
    },
    {
        title: 'art_mirror',
        img: mirror,
        chance: '1%',
    },
];

const rebirthOutcomesBulls: OutcomesProps[] = [
    {
        title: 'genesis_eagle',
        img: genesisEagles,
        chance: '30%',
        size: 'big',
    },
    {
        title: 'genesis_feline',
        img: genesisFelines,
        chance: '10%',
        size: 'big',
    },
    {
        title: 'garage',
        img: compoundedGarages,
        chance: '40%',
    },
    {
        title: 'art_mutarium_d',
        img: mutariumDImg,
        chance: '5%',
    },
    {
        title: 'art_mutarium_g',
        img: mutariumGImg,
        chance: '5%',
    },
    {
        title: 'art_fix_gene',
        img: fixGene,
        chance: '4%',
    },
    {
        title: 'art_free_gene',
        img: freeGene,
        chance: '4%',
    },
    {
        title: 'vperch',
        img: compoundedPerches,
        chance: '1%',
        size: 'big',
    },
    {
        title: 'art_mirror',
        img: mirror,
        chance: '1%',
    },
];

export const rebirthVPerches: OutcomesProps[] = [
    {
        title: 'vperch',
        img: vPerchR,
        code: 'vperch_R',
        chance: '25%',
    },
    {
        title: 'vperch',
        img: vPerchG,
        code: 'vperch_G',
        chance: '25%',
    },
    {
        title: 'vperch',
        img: vPerchB,
        code: 'vperch_B',
        chance: '25%',
    },
    {
        title: 'vperch',
        img: vPerchY,
        code: 'vperch_Y',
        chance: '25%',
    },
];

const rebirthOutcomeDockings: OutcomesProps[] = [
    {
        title: 'docking',
        img: dockingA,
        code: 'docking_A',
        chance: '25%',
    },
    {
        title: 'docking',
        img: dockingB,
        code: 'docking_B',
        chance: '25%',
    },
    {
        title: 'docking',
        img: dockingC,
        code: 'docking_C',
        chance: '25%',
    },
    {
        title: 'docking',
        img: dockingD,
        code: 'docking_D',
        chance: '25%',
    },
];

const rebirthOutcomeBattlegrounds: OutcomesProps[] = [
    {
        title: 'battleground',
        img: battlegroundA,
        code: 'battleground_A',
        chance: '25%',
    },
    {
        title: 'battleground',
        img: battlegroundB,
        code: 'battleground_B',
        chance: '25%',
    },
    {
        title: 'battleground',
        img: battlegroundC,
        code: 'battleground_C',
        chance: '25%',
    },
    {
        title: 'battleground',
        img: battlegroundD,
        code: 'battleground_D',
        chance: '25%',
    },
];

const rebirthOutcomePerches: OutcomesProps[] = [
    {
        title: 'perch',
        img: perchR,
        code: 'perch_R',
        chance: '25%',
    },
    {
        title: 'perch',
        img: perchG,
        code: 'perch_G',
        chance: '25%',
    },
    {
        title: 'perch',
        img: perchB,
        code: 'perch_B',
        chance: '25%',
    },
    {
        title: 'perch',
        img: perchY,
        code: 'perch_Y',
        chance: '25%',
    },
];

const rebirthOutcomeBeaches: OutcomesProps[] = [
    {
        title: 'beach',
        img: beachD,
        code: 'beach_D',
        chance: '25%',
    },
    {
        title: 'beach',
        img: beachG,
        code: 'beach_G',
        chance: '25%',
    },
    {
        title: 'beach',
        img: beachR,
        code: 'beach_R',
        chance: '25%',
    },
    {
        title: 'beach',
        img: beachS,
        code: 'beach_S',
        chance: '25%',
    },
];

const rebirthOutcomeGarages: OutcomesProps[] = [
    {
        title: 'garage',
        img: garageA,
        code: 'garage_A',
        chance: '25%',
    },
    {
        title: 'garage',
        img: garageB,
        code: 'garage_B',
        chance: '25%',
    },
    {
        title: 'garage',
        img: garageC,
        code: 'garage_C',
        chance: '25%',
    },
    {
        title: 'garage',
        img: garageD,
        code: 'garage_D',
        chance: '25%',
    },
];

const rebirthOutcomeStables: OutcomesProps[] = [
    {
        title: 'garage',
        img: garageA,
        code: 'garage_A',
        chance: '25%',
    },
    {
        title: 'garage',
        img: garageB,
        code: 'garage_B',
        chance: '25%',
    },
    {
        title: 'garage',
        img: garageC,
        code: 'garage_C',
        chance: '25%',
    },
    {
        title: 'garage',
        img: garageD,
        code: 'garage_D',
        chance: '25%',
    },
];

const rebirthOutcomes: Record<AnimalType, OutcomesProps[]> = {
    [AnimalType.DUCKS]: rebirthOutcomesDucks,
    [AnimalType.TURTLES]: rebirthOutcomesTurtles,
    [AnimalType.CANINES]: rebirthOutcomesCanines,
    [AnimalType.FELINES]: rebirthOutcomesFelines,
    [AnimalType.EAGLES]: rebirthOutcomesEagles,
    [AnimalType.BULLS]: rebirthOutcomesBulls,
    [AnimalType.MUTANTS]: [],
};

export const rebirthStakingOutcomes: Record<AnimalType, OutcomesProps[]> = {
    [AnimalType.DUCKS]: rebirthOutcomePerches,
    [AnimalType.TURTLES]: rebirthOutcomeBeaches,
    [AnimalType.CANINES]: rebirthOutcomeDockings,
    [AnimalType.FELINES]: rebirthOutcomeBattlegrounds,
    [AnimalType.EAGLES]: rebirthOutcomeGarages,
    [AnimalType.BULLS]: rebirthOutcomeStables,
    [AnimalType.MUTANTS]: [],
};

export default rebirthOutcomes;
