import React from 'react';

import { IDuckDetailsV2 } from '$shared/types/ducks';
import { IMutantDetails, ITurtleDetailsV2 } from '$shared/types';
import { IAnimalDetailsV2 } from '$shared/types/animals';
import { ANIMAL_PREFIXES } from '$shared/enums';

import ChanceGetDuck from '$/components/ChanceGetDuck';
import useChanceToGetAnimal from '$/hooks/animals/useChanceToGetAnimal';
import ChanceGetMutant from '$/components/ChanceGetMutant';
import useChanceToGetMutant from '$/hooks/mutant/useChanceToGetMutant';

interface Props {
    firstAnimal: IDuckDetailsV2 | ITurtleDetailsV2 | IAnimalDetailsV2 | IMutantDetails;
    secondAnimal: IDuckDetailsV2 | ITurtleDetailsV2 | IAnimalDetailsV2 | IMutantDetails;
}

const Probability = ({ firstAnimal, secondAnimal }: Props): JSX.Element | null => {
    const { data: possibleAnimals = [] } = useChanceToGetAnimal(firstAnimal?.name, secondAnimal?.name);
    const { data: possibleMutants = [] } = useChanceToGetMutant(firstAnimal?.name, secondAnimal?.name);

    if (firstAnimal.name.includes(ANIMAL_PREFIXES.DUCK) && secondAnimal.name.includes(ANIMAL_PREFIXES.TURTLE)) {
        return <ChanceGetMutant data={possibleMutants} />;
    }

    return <ChanceGetDuck data={possibleAnimals} />;
};

export default Probability;
