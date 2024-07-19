import React, { useContext } from 'react';
import { Trans } from 'react-i18next';

import Modal from '$/components/common/Modal';
import { DucklingCard } from '$/components/Cards';
import Title from '$/components/common/Title';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import st from './BornDucklingModal.module.css';
import { breedingContext } from '../../context';

const BornDucklingModal = (): JSX.Element => {
    const { setSelectedFirstAnimal, setSelectedSecondAnimal, bornDuckling, setBornDuckling } =
        useContext(breedingContext);
    const discardSelectedDucks = useEffectiveCallback(() => {
        setSelectedFirstAnimal(null);
        setSelectedSecondAnimal(null);
    });

    const isOpen = !!bornDuckling;

    const handleClose = useEffectiveCallback(() => {
        setBornDuckling(null);
        discardSelectedDucks();
    });

    return (
        <Modal isShown={isOpen} overlayClassName={st.overlay} onClose={handleClose}>
            <Title size="h2" className={st.title}>
                <Trans i18nKey="breeding.born_duckling_modal.title" />
            </Title>

            {!!bornDuckling && <DucklingCard duckling={bornDuckling} />}
        </Modal>
    );
};

export default BornDucklingModal;
