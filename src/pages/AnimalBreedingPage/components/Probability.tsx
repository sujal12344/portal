import React from 'react';

import { IDuckDetailsV2 } from '$shared/types/ducks';

import useChanceToGetDuck from '$/hooks/duck/useChanceToGetDuck';
import ChanceGetDuck from '$/components/ChanceGetDuck';

interface Props {
    firstDuck: IDuckDetailsV2;
    secondDuck: IDuckDetailsV2;
}

const Probability = ({ firstDuck, secondDuck }: Props): JSX.Element | null => {
    const { data: possibleDucks = [] } = useChanceToGetDuck(firstDuck?.name, secondDuck?.name);

    return <ChanceGetDuck data={possibleDucks} />;
};

export default Probability;
