import React from 'react';
import { useRecoilState } from 'recoil';
import { Trans } from 'react-i18next';

import Modal from '$/components/common/Modal';
import { DucklingCard } from '$/components/Cards';
import Title from '$/components/common/Title';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import { bornDucklingAtom } from '../../states';
import { useSelectedDucks } from '../../hooks';
import st from './BornDucklingModal.module.css';

const BornDucklingModal = (): JSX.Element => {
    const [bornDuckling, setBornDuckling] = useRecoilState(bornDucklingAtom);
    const [, , discardSelectedDucks] = useSelectedDucks();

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
