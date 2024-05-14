import { ReactNode } from 'react';
import { useRecoilState } from 'recoil';
import { Button, Modal, ModalBody, ModalFooter, ModalHeader } from 'reactstrap';
import { Trans } from 'react-i18next';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import { PERCH_LIST_MODAL_TYPE } from '../../constants';
import { perchListModalTypeAtom } from '../../state/modals';

interface Props {
    // ducks: IDuckDetails[] | undefined;
    // eslint-disable-next-line react/no-unused-prop-types
    type?: PERCH_LIST_MODAL_TYPE;

    children: ReactNode;
}

const PerchListModalTemplate = (props: Props): JSX.Element => {
    const { type, children } = props;
    const [currentType, setModalType] = useRecoilState(perchListModalTypeAtom);
    const closeModal = useEffectiveCallback(() => setModalType(PERCH_LIST_MODAL_TYPE.NONE));

    return (
        <Modal isOpen={type === currentType} size="lg" toggle={closeModal}>
            <ModalHeader toggle={closeModal}>
                <Trans i18nKey="artefact.buy_perch" />
            </ModalHeader>

            <ModalBody>{children}</ModalBody>

            <ModalFooter>
                <Button color="secondary" size="lg" onClick={closeModal}>
                    <Trans i18nKey="common.close" />
                </Button>
            </ModalFooter>
        </Modal>
    );
};

export default PerchListModalTemplate;
