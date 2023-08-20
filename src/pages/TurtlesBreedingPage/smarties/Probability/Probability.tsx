import React from 'react';

import type { ITurtlesDetails } from '$shared/types';

import useChanceToGetTurtle from '$/hooks/duck/useChanceToGetTurtle';
import ChanceGetTurtle from '$/components/ChanceGetTurtle/ChanceGetTurtle';

interface Props {
    firstTurtle: ITurtlesDetails;
    secondTurtle: ITurtlesDetails;
}

const Probability = ({ firstTurtle, secondTurtle }: Props): JSX.Element | null => {
    const { data: possibleTurtles = [] } = useChanceToGetTurtle(firstTurtle?.name, secondTurtle?.name);

    return <ChanceGetTurtle data={possibleTurtles} />;
};

export default Probability;
