import React, { useEffect, useMemo } from 'react';
import { Trans } from 'react-i18next';
import { useRecoilState, useSetRecoilState } from 'recoil';

import turtleShadow from '$/assets/svg/turtles/turtle-shadow.svg';
import { Turtle } from '$/components/Cards';
import { CardTemplate } from '$/components/Cards/Card';

import {
    firstSelectedTurtleAtom,
    firstSelectionModalOpenedAtom,
    secondSelectedTurtleAtom,
    secondSelectionModalOpenedAtom,
} from '../../states';
import TurtleSelectionModal from './TurtleSelectionModal';

interface Props {
    type: 'first' | 'second';
}

const TurtleSelection = ({ type }: Props): JSX.Element => {
    const [selectedTurtle, setSelectedTurtle] = useRecoilState(
        type === 'first' ? firstSelectedTurtleAtom : secondSelectedTurtleAtom,
    );
    const setModalOpenState = useSetRecoilState(
        type === 'first' ? firstSelectionModalOpenedAtom : secondSelectionModalOpenedAtom,
    );

    const footerParam = useMemo(
        () => ({
            text: <Trans i18nKey="turtles_breeding.select_duck_modal.card_button.title" />,
            onClick: () => setModalOpenState(true),
        }),
        [setModalOpenState],
    );

    useEffect(() => () => setSelectedTurtle(null), [setSelectedTurtle]);

    return (
        <>
            {selectedTurtle ? (
                <Turtle isAuth withoutLink params={selectedTurtle} footer={footerParam} />
            ) : (
                <CardTemplate
                    isAuth
                    background="#444955"
                    cover={<img src={turtleShadow} alt={`${type} turtle`} />}
                    footer={footerParam}
                />
            )}
            <TurtleSelectionModal type={type} />
        </>
    );
};

export default TurtleSelection;
