import { AnimalType } from '$shared/types/animals';

import BlueDocking from '$/assets/svg/canine-docking/A.svg';
import RedDocking from '$/assets/svg/canine-docking/B.svg';
import GreenDocking from '$/assets/svg/canine-docking/D.svg';
import PurpleDocking from '$/assets/svg/canine-docking/C.svg';
import BattlegroundA from '$/assets/svg/feline-battleground/A.svg';
import BattlegroundB from '$/assets/svg/feline-battleground/B.svg';
import BattlegroundC from '$/assets/svg/feline-battleground/C.svg';
import BattlegroundD from '$/assets/svg/feline-battleground/D.svg';

const animalStakingItemColors = {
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
};

const ShowDocking = (colorLetter: string, animalType: AnimalType): JSX.Element => (
    <img src={animalStakingItemColors[animalType][colorLetter]} alt="staking Item" />
);

export default ShowDocking;
