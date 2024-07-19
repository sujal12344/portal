import React from 'react';

import type { IDuckDetails } from '$shared/types';

import useChanceToGetDuck from '$/hooks/duck/useChanceToGetDuck';
import ChanceGetDuck from '$/components/ChanceGetDuck';

interface Props {
    firstDuck: IDuckDetails;
    secondDuck: IDuckDetails;
}

const Probability = ({ firstDuck, secondDuck }: Props): JSX.Element | null => {
    const { data: possibleDucks = [] } = useChanceToGetDuck(firstDuck?.name, secondDuck?.name);

    return <ChanceGetDuck data={possibleDucks} />;
};

export default Probability;
