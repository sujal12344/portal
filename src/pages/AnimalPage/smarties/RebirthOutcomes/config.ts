import { AnimalType } from '$shared/types/animals';

import artefactService from '$/services/api/artefact';
import staticsService from '$/services/statics';
import compoundedPerches from '$/assets/svg/perches/compounded-perches.png';
import compoundedDockings from '$/assets/svg/canine-docking/compounded_dockings.png';
import compoundedBattlegrounds from '$/assets/svg/feline-battleground/compounded_battlegrounds.png';
import compoundedGarages from '$/assets/svg/garages/compounded_garages.png';
import compoundedBeaches from '$/assets/svg/beaches/compounded_beaches.png';
import genesisCanines from '$/assets/img/genesis_canines.png';
import genesisFelines from '$/assets/img/genesis_felines.png';
import genesisEagles from '$/assets/img/genesis_eagles.png';

type OutcomesProps = {
    title: string;
    img: string;
    chance: string;
    newChance?: string;
    level?: number;
    size?: 'big' | 'bigger';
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
const imgGenesis = staticsService.get('REBIRTH_OUTCOMES', 'GENESIS'); // genesis ducks
const imgGenesisTurtle = staticsService.get('REBIRTH_OUTCOMES', 'GENESIS_TURTLE');
const eastSword = artefactService.getItemImage('ART-EAST_SWORD');
const eastTail = artefactService.getItemImage('ART-EAST_TAIL');
const eastArmour = artefactService.getItemImage('ART-EAST_ARMOUR');

const rebirthOutcomesDucks: OutcomesProps[] = [
    {
        title: 'docking',
        img: compoundedDockings,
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
        title: 'art_freegene',
        img: freeGene,
        chance: '2%',
    },
    {
        title: 'art_fixgene',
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
    // {COMMMENTED JUST UNTIL THE END OF EASTER EVENT
    //     title: 'beach',
    //     img: compoundedBeaches,
    //     chance: '20%',
    // },
    {
        title: 'beach',
        img: compoundedBeaches,
        chance: '5%',
    },
    {
        title: 'art_east_armour',
        img: eastArmour,
        chance: '15%',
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
        title: 'art_freegene',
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
        title: 'art_freegene',
        img: freeGene,
        chance: '2%',
    },
    {
        title: 'art_fixgene',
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
    // { COMMMENTED JUST UNTIL THE END OF EASTER EVENT
    //     title: 'feed_15',
    //     img: feedLimit15Img,
    //     chance: '3%',
    // },
    // {
    //     title: 'feed_20',
    //     img: feedLimit20Img,
    //     chance: '3%',
    // },
    // {
    //     title: 'feed_25',
    //     img: feedLimit25Img,
    //     chance: '2%',
    // },
    // {
    //     title: 'feed_50',
    //     img: feedLimit50Img,
    //     chance: '2%',
    // },
    // {
    //     title: 'feed_100',
    //     img: feedLimit100Img,
    //     chance: '2%',
    // },
    {
        title: 'feed_15',
        img: feedLimit15Img,
        chance: '3%',
    },
    {
        title: 'art_east_tail',
        img: eastTail,
        chance: '15%',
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
    // { COMMMENTED JUST UNTIL THE END OF EASTER EVENT
    //     title: 'art_mutarium_d',
    //     img: mutariumDImg,
    //     chance: '3%',
    // },
    // {
    //     title: 'art_mutarium_g',
    //     img: mutariumGImg,
    //     chance: '3%',
    // },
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
        title: 'art_freegene',
        img: freeGene,
        chance: '2%',
    },
    {
        title: 'art_fixgene',
        img: fixGene,
        chance: '2%',
    },
    // { COMMMENTED JUST UNTIL THE END OF EASTER EVENT
    //     title: 'feed_5',
    //     img: feedLimit5Img,
    //     chance: '10%',
    // },
    // {
    //     title: 'feed_10',
    //     img: feedLimit10Img,
    //     chance: '7%',
    // },
    // {
    //     title: 'feed_15',
    //     img: feedLimit15Img,
    //     chance: '3%',
    // },
    // {
    //     title: 'feed_20',
    //     img: feedLimit20Img,
    //     chance: '3%',
    // },
    // {
    //     title: 'feed_25',
    //     img: feedLimit25Img,
    //     chance: '2%',
    // },
    {
        title: 'art_east_sword',
        img: eastSword,
        chance: '25%',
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
        title: 'art_fixgene',
        img: fixGene,
        chance: '4%',
    },
    {
        title: 'art_freegene',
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

const rebirthOutcomes: Record<AnimalType, OutcomesProps[]> = {
    [AnimalType.DUCKS]: rebirthOutcomesDucks,
    [AnimalType.TURTLES]: rebirthOutcomesTurtles,
    [AnimalType.CANINES]: rebirthOutcomesCanines,
    [AnimalType.FELINES]: rebirthOutcomesFelines,
    [AnimalType.EAGLES]: rebirthOutcomesEagles,
    [AnimalType.MUTANTS]: [],
};

export default rebirthOutcomes;
