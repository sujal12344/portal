import { AnimalType } from '$shared/types/animals';

import BlueDocking from '$/assets/svg/canine-docking/A.svg';
import RedDocking from '$/assets/svg/canine-docking/B.svg';
import PurpleDocking from '$/assets/svg/canine-docking/C.svg';
import GreenDocking from '$/assets/svg/canine-docking/D.svg';
import BattlegroundA from '$/assets/svg/feline-battleground/A.svg';
import BattlegroundB from '$/assets/svg/feline-battleground/B.svg';
import BattlegroundC from '$/assets/svg/feline-battleground/C.svg';
import BattlegroundD from '$/assets/svg/feline-battleground/D.svg';
import GarageA from '$/assets/svg/garages/A.svg';
import GarageB from '$/assets/svg/garages/B.svg';
import GarageC from '$/assets/svg/garages/C.svg';
import GarageD from '$/assets/svg/garages/D.svg';
import BeachD from '$/assets/svg/beaches/D.svg';
import BeachG from '$/assets/svg/beaches/G.svg';
import BeachR from '$/assets/svg/beaches/R.svg';
import BeachS from '$/assets/svg/beaches/S.svg';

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
