import { AnimalType } from '$shared/types/animals';

import artefactService from '$/services/api/artefact';
import staticsService from '$/services/statics';

type OutcomeChances = {
    GENESIS?: string;
    PERCH?: string;
    GLASSES?: string;
    SUIT?: string;
    DUCKLING_2?: string;
    DUCKLING_10?: string;
    DUCKLING_20?: string;
};

type OutcomesProps = {
    title: string;
    img: string;
    chance: string;
    newChance?: string;
    level?: number;
};

const THANKSGIVING_OUTCOME: OutcomeChances = {
    GENESIS: '4%',
    PERCH: '40%',
    GLASSES: '10%',
    SUIT: '10%',
    DUCKLING_2: '17%',
    DUCKLING_10: '7%',
    DUCKLING_20: '2%',
};
// const perchB = artefactService.getStakingItemImage('perches', 'B');
// const perchg = artefactService.getStakingItemImage('perches', 'G');
// const perchR = artefactService.getStakingItemImage('perches', 'R');
// const perchY = artefactService.getStakingItemImage('perches', 'Y');
const dockingA = artefactService.getStakingItemImage('dockings', 'A');
const dockingB = artefactService.getStakingItemImage('dockings', 'B');
const dockingC = artefactService.getStakingItemImage('dockings', 'C');
const dockingD = artefactService.getStakingItemImage('dockings', 'D');
const imgGenesisFeliA = artefactService.getItemImage('FELI-AAAAAAAA-GG');
const imgGenesisFeliB = artefactService.getItemImage('FELI-BBBBBBBB-GG');
const imgGenesisFeliC = artefactService.getItemImage('FELI-CCCCCCCC-GG');
const imgGenesisFeliD = artefactService.getItemImage('FELI-DDDDDDDD-GG');
const imgGenesisCaniA = artefactService.getItemImage('CANI-AAAAAAAA-GG');
const imgGenesisCaniB = artefactService.getItemImage('CANI-BBBBBBBB-GG');
const imgGenesisCaniC = artefactService.getItemImage('CANI-CCCCCCCC-GG');
const imgGenesisCaniD = artefactService.getItemImage('CANI-DDDDDDDD-GG');
const battlegroundA = artefactService.getStakingItemImage('battlegrounds', 'A');
const battlegroundB = artefactService.getStakingItemImage('battlegrounds', 'B');
const battlegroundC = artefactService.getStakingItemImage('battlegrounds', 'C');
const battlegroundD = artefactService.getStakingItemImage('battlegrounds', 'D');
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
const imgGenesis = staticsService.get('REBIRTH_OUTCOMES', 'GENESIS');
const imgGenesisTurtle = staticsService.get('REBIRTH_OUTCOMES', 'GENESIS_TURTLE');

const newOutcomes = (thanskgivingEnabled: boolean): OutcomeChances => (thanskgivingEnabled ? THANKSGIVING_OUTCOME : {});

const rebirthOutcomesDucks = (thanskgivingEnabled = false): OutcomesProps[] => [
    {
        title: 'docking_a',
        img: dockingA,
        chance: '10%',
    },
    {
        title: 'docking_b',
        img: dockingB,
        chance: '10%',
    },
    {
        title: 'docking_c',
        img: dockingC,
        chance: '10%',
    },
    {
        title: 'docking_d',
        img: dockingD,
        chance: '10%',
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
        newChance: newOutcomes(thanskgivingEnabled).GENESIS,
    },
    {
        title: 'duckling',
        img: 'ducks/ducklings/duckling-3.svg',
        chance: '5%',
        level: 40,
        newChance: newOutcomes(thanskgivingEnabled).GENESIS,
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
const rebirthOutcomesTurtles = (thanskgivingEnabled = false): OutcomesProps[] => [
    {
        title: 'docking_a',
        img: dockingA,
        chance: '10%',
    },
    {
        title: 'docking_b',
        img: dockingB,
        chance: '10%',
    },
    {
        title: 'docking_c',
        img: dockingC,
        chance: '10%',
    },
    {
        title: 'docking_d',
        img: dockingD,
        chance: '10%',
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
        newChance: newOutcomes(thanskgivingEnabled).GENESIS,
    },
    {
        title: 'duckling',
        img: 'ducks/ducklings/duckling-3.svg',
        chance: '5%',
        level: 40,
        newChance: newOutcomes(thanskgivingEnabled).GENESIS,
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
const rebirthOutcomesCanines = (thanskgivingEnabled = false): OutcomesProps[] => [
    {
        title: 'docking_a',
        img: dockingA,
        chance: '10%',
    },
    {
        title: 'docking_b',
        img: dockingB,
        chance: '10%',
    },
    {
        title: 'docking_c',
        img: dockingC,
        chance: '10%',
    },
    {
        title: 'docking_d',
        img: dockingD,
        chance: '10%',
    },
    {
        title: 'genesis_canine',
        img: imgGenesisCaniA,
        chance: '1.25%',
    },
    {
        title: 'genesis_canine',
        img: imgGenesisCaniB,
        chance: '1.25%',
    },
    {
        title: 'genesis_canine',
        img: imgGenesisCaniC,
        chance: '1.25%',
    },
    {
        title: 'genesis_canine',
        img: imgGenesisCaniD,
        chance: '1.25%',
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
        newChance: newOutcomes(thanskgivingEnabled).GENESIS,
    },
    {
        title: 'duckling',
        img: 'ducks/ducklings/duckling-3.svg',
        chance: '5%',
        level: 40,
        newChance: newOutcomes(thanskgivingEnabled).GENESIS,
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
const rebirthOutcomesFelines = (thanskgivingEnabled = false): OutcomesProps[] => [
    {
        title: 'battleground_a',
        img: battlegroundA,
        chance: '10%',
    },
    {
        title: 'battleground_b',
        img: battlegroundB,
        chance: '10%',
    },
    {
        title: 'battleground_c',
        img: battlegroundC,
        chance: '10%',
    },
    {
        title: 'battleground_d',
        img: battlegroundD,
        chance: '10%',
    },
    {
        title: 'genesis_feline',
        img: imgGenesisFeliA,
        chance: '1.25%',
    },
    {
        title: 'genesis_feline',
        img: imgGenesisFeliB,
        chance: '1.25%',
    },
    {
        title: 'genesis_feline',
        img: imgGenesisFeliC,
        chance: '1.25%',
    },
    {
        title: 'genesis_feline',
        img: imgGenesisFeliD,
        chance: '1.25%',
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
        newChance: newOutcomes(thanskgivingEnabled).GENESIS,
    },
    {
        title: 'duckling',
        img: 'ducks/ducklings/duckling-3.svg',
        chance: '5%',
        level: 40,
        newChance: newOutcomes(thanskgivingEnabled).GENESIS,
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

const rebirthOutcomes: (thanksgivingEnabled: boolean) => Record<AnimalType, OutcomesProps[]> = (
    thanksgivingEnabled = false,
) => ({
    [AnimalType.DUCKS]: rebirthOutcomesDucks(thanksgivingEnabled),
    [AnimalType.TURTLES]: rebirthOutcomesTurtles(thanksgivingEnabled),
    [AnimalType.CANINES]: rebirthOutcomesCanines(thanksgivingEnabled),
    [AnimalType.FELINES]: rebirthOutcomesFelines(thanksgivingEnabled),
    [AnimalType.MUTANTS]: [],
});

export default rebirthOutcomes;
