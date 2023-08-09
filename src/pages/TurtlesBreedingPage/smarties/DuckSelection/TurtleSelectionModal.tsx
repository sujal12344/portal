import React from 'react';
import { useRecoilState } from 'recoil';
import { Trans } from 'react-i18next';
import { ModalBody, ModalHeader, Modal } from 'reactstrap';

import { ITurtlesDetails } from '$shared/types';

import { CardsContainer, Turtle } from '$/components/Cards';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import { useSelectableTurtlesForBreeding } from '../../hooks';
import { firstSelectionModalOpenedAtom, secondSelectionModalOpenedAtom } from '../../states';

interface Props {
    type: 'first' | 'second';
}

const TurtleSelectionModal = ({ type }: Props): JSX.Element => {
    const [selectableTurtles, selectTurtle] = useSelectableTurtlesForBreeding(type);
    const [isOpen, setOpenedState] = useRecoilState(
        type === 'first' ? firstSelectionModalOpenedAtom : secondSelectionModalOpenedAtom,
    );
    const onClose = useEffectiveCallback(() => setOpenedState(false));
    const select = useEffectiveCallback(async (selectedTurtle: ITurtlesDetails) => {
        selectTurtle(selectedTurtle);
        setOpenedState(false);
    });

    return (
        <Modal isOpen={isOpen} size="xl" toggle={onClose}>
            <ModalHeader toggle={onClose}>
                <Trans i18nKey="turtles_breeding.select_duck_modal.title" />
            </ModalHeader>

            <ModalBody>
                <CardsContainer>
                    {selectableTurtles.map((turtle) => (
                        <Turtle key={turtle.assetId} params={turtle} isAuth withoutLink onClick={select} />
                    ))}
                </CardsContainer>
            </ModalBody>
        </Modal>
    );
};

export default TurtleSelectionModal;
