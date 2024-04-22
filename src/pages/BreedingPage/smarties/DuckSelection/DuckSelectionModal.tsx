import React from 'react';
import { useRecoilState } from 'recoil';
import { Trans } from 'react-i18next';
import { Modal, ModalBody, ModalHeader } from 'reactstrap';

import { IDuckDetails } from '$shared/types';

import Duck from '$/components/Cards/Duck';
import { CardsContainer } from '$/components/Cards';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import { useSelectableDucksForBreeding } from '../../hooks';
import { firstSelectionModalOpenedAtom, secondSelectionModalOpenedAtom } from '../../states';

interface Props {
    type: 'first' | 'second';
}

const DuckSelectionModal = ({ type }: Props): JSX.Element => {
    const [selectableDucks, selectDuck] = useSelectableDucksForBreeding(type);
    const [isOpen, setOpenedState] = useRecoilState(
        type === 'first' ? firstSelectionModalOpenedAtom : secondSelectionModalOpenedAtom,
    );
    const onClose = useEffectiveCallback(() => setOpenedState(false));
    const select = useEffectiveCallback(async (selectedDuck: IDuckDetails) => {
        selectDuck(selectedDuck);
        setOpenedState(false);
    });

    return (
        <Modal isOpen={isOpen} size="xl" toggle={onClose}>
            <ModalHeader toggle={onClose}>
                <Trans i18nKey="breeding.select_duck_modal.title" />
            </ModalHeader>

            <ModalBody>
                <CardsContainer>
                    {selectableDucks.map((duck) => (
                        <Duck withoutExtra key={duck.assetId} params={duck} isAuth withoutLink onClick={select} />
                    ))}
                </CardsContainer>
            </ModalBody>
        </Modal>
    );
};

export default DuckSelectionModal;
