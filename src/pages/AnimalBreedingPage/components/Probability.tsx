import { IMutantDetails, ITurtleDetailsV2 } from '$shared/types';
import { IAnimalDetailsV2 } from '$shared/types/animals';
import { IDuckDetailsV2 } from '$shared/types/ducks';

import ChanceGetAnimal from '$/components/ChanceGetDuck';
import useChanceToGetAnimal from '$/hooks/animals/useChanceToGetAnimal';

interface Props {
    firstAnimal: IDuckDetailsV2 | ITurtleDetailsV2 | IAnimalDetailsV2 | IMutantDetails;
    secondAnimal: IDuckDetailsV2 | ITurtleDetailsV2 | IAnimalDetailsV2 | IMutantDetails;
}

const Probability = ({ firstAnimal, secondAnimal }: Props): JSX.Element | null => {
    const { data: possibleAnimals = [] } = useChanceToGetAnimal(firstAnimal?.name, secondAnimal?.name);

    return <ChanceGetAnimal data={possibleAnimals} />;
};

export default Probability;
