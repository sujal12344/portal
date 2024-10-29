import { useState } from 'react';
import { FormGroup, Label } from 'reactstrap';

import { CheatReasonsEnum } from '$shared/types/hunt';
import { noop } from '$shared/utils';

import Dropdown from '$/components/Dropdown';
import Button from '$/components/common/Button';
import Modal from '$/components/common/Modal';
import Title from '$/components/common/Title';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { useOnEscapePress } from '$/hooks/useToggleOpen';
import { AdminUserWithEggs } from '$/types/duck';

import classes from './BlockUserModal.module.scss';

const reasons = Object.keys(CheatReasonsEnum).map((key) => ({
    title: key,
    name: CheatReasonsEnum[key],
}));

const BlockUserModal = ({
    isOpen,
    setIsOpen,
    submit,
    user,
}: {
    isOpen: boolean;
    setIsOpen: (boolean) => void;
    user: AdminUserWithEggs | null;
    submit: ({ reason, user }: { reason: CheatReasonsEnum; user: AdminUserWithEggs }) => void;
}): JSX.Element => {
    const [reason, setReason] = useState<CheatReasonsEnum>(CheatReasonsEnum.FakeLocation);
    const closeModal = useEffectiveCallback(() => setIsOpen(false));

    useOnEscapePress(isOpen ? closeModal : noop);

    const onSubmit = useEffectiveCallback(() => user && submit({ reason, user }));
    const onReasonSelect = useEffectiveCallback((e) => setReason(e.currentTarget.name as CheatReasonsEnum));

    return (
        <Modal isShown={isOpen} onClose={closeModal} className={classes.content}>
            <Title className={classes.title}>Block User</Title>
            <div>
                <Label>User Address</Label>
                {user?.userAddress}
            </div>
            <div>
                <Label>Reward Amount </Label>
                {'  '}
                {user?.reward}$
            </div>
            <FormGroup>
                <Label>Block Reason</Label>
                <Dropdown
                    className={classes.dropdown}
                    currentClassName={classes.current}
                    optionClassName={classes.option}
                    current={reason}
                    items={reasons}
                    onClick={onReasonSelect}
                />
            </FormGroup>
            <div className={classes.buttons}>
                <Button color="black" onClick={closeModal}>
                    Close
                </Button>
                <Button color="default" onClick={onSubmit}>
                    Block
                </Button>
            </div>
        </Modal>
    );
};

export default BlockUserModal;
