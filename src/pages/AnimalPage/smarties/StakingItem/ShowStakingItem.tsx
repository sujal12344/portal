import { AnimalType } from '$shared/types/animals';

const BlueDocking = '/img/assets/svg/canine-docking/A.svg';
const RedDocking = '/img/assets/svg/canine-docking/B.svg';
const PurpleDocking = '/img/assets/svg/canine-docking/C.svg';
const GreenDocking = '/img/assets/svg/canine-docking/D.svg';
const BattlegroundA = '/img/assets/svg/feline-battleground/A.svg';
const BattlegroundB = '/img/assets/svg/feline-battleground/B.svg';
const BattlegroundC = '/img/assets/svg/feline-battleground/C.svg';
const BattlegroundD = '/img/assets/svg/feline-battleground/D.svg';
const GarageA = '/img/assets/svg/garages/A.svg';
const GarageB = '/img/assets/svg/garages/B.svg';
const GarageC = '/img/assets/svg/garages/C.svg';
const GarageD = '/img/assets/svg/garages/D.svg';
const BeachD = '/img/assets/svg/beaches/D.svg';
const BeachG = '/img/assets/svg/beaches/G.svg';
const BeachR = '/img/assets/svg/beaches/R.svg';
const BeachS = '/img/assets/svg/beaches/S.svg';

const animalStakingItemColors = {
    [AnimalType.TURTLES]: {
        D: BeachD,
        G: BeachG,
        R: BeachR,
        S: BeachS,
    },
    [AnimalType.CANINES]: {
        A: RedDocking,
        B: PurpleDocking,
        C: GreenDocking,
        D: BlueDocking,
    },
    [AnimalType.FELINES]: {
        A: BattlegroundA,
        B: BattlegroundB,
        C: BattlegroundC,
        D: BattlegroundD,
    },
    [AnimalType.EAGLES]: {
        A: GarageA,
        B: GarageB,
        C: GarageC,
        D: GarageD,
    },
};

const ShowDocking = ({ colorLetter, animalType }: { colorLetter: string; animalType: AnimalType }): JSX.Element => (
    <img src={animalStakingItemColors[animalType][colorLetter]} alt="staking Item" />
);

export default ShowDocking;
