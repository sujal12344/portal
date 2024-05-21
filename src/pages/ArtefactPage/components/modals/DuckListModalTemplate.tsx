import React, { ReactNode } from 'react';
import { Alert, Button, Modal, ModalBody, ModalFooter, ModalHeader } from 'reactstrap';
import { Trans } from 'react-i18next';
import { useRecoilState } from 'recoil';

import type { IDuckDetails } from '$shared/types';
import { IDuckDetailsV2 } from '$shared/types/ducks';

import Preloader from '$/components/common/Preloader';
import { CardsContainer } from '$/components/Cards';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import { duckListModalTypeAtom } from '../../state/modals';
import { DUCK_LIST_MODAL_TYPE } from '../../constants';

interface Props {
    type: DUCK_LIST_MODAL_TYPE;
    ducks: IDuckDetails[] | IDuckDetailsV2[] | undefined;
    isLoading: boolean;
    children: ReactNode;
}

const ModalContent = ({ ducks, type, isLoading, children }: Props) => {
    if (isLoading) {
        return <Preloader />;
    }

    if (ducks?.length === 0) {
        return (
            <Alert color="warning text-center">
                <Trans i18nKey={`artefact.modal.${type.toLowerCase()}.empty`} />
            </Alert>
        );
    }

    return <CardsContainer>{children}</CardsContainer>;
};

const DuckListModalTemplate = (props: Props): JSX.Element => {
    const { type, children } = props;
    const [currentType, setModalType] = useRecoilState(duckListModalTypeAtom);
    const closeModal = useEffectiveCallback(() => setModalType(DUCK_LIST_MODAL_TYPE.NONE));

    return (
        <Modal isOpen={type === currentType} size="lg" toggle={closeModal}>
            <ModalHeader toggle={closeModal}>
                <Trans i18nKey={`artefact.modal.${type.toLowerCase()}.title`} />
            </ModalHeader>

            <ModalBody>
                <ModalContent {...props}>{children}</ModalContent>
            </ModalBody>

            <ModalFooter>
                <Button color="secondary" size="lg" onClick={closeModal}>
                    <Trans i18nKey="common.close" />
                </Button>
            </ModalFooter>
        </Modal>
    );
};

export default DuckListModalTemplate;
