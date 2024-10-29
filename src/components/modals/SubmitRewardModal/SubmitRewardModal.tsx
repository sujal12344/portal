import dayjs from 'dayjs';
import { Label } from 'reactstrap';

import { noop } from '$shared/utils';

import Button from '$/components/common/Button';
import Modal from '$/components/common/Modal';
import Title from '$/components/common/Title';
import { DATE } from '$/constants';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { useOnEscapePress } from '$/hooks/useToggleOpen';
import { AdminHuntDailyCaughtEggsReward } from '$/types/duck';

import classes from './SubmitRewardModal.module.css';

const SubmitRewardModal = ({
    isOpen,
    setIsOpen,
    submit,
    eggReward,
}: {
    isOpen: boolean;
    setIsOpen: (boolean) => void;
    eggReward: AdminHuntDailyCaughtEggsReward | undefined;
    submit: () => void;
}): JSX.Element => {
    const closeModal = useEffectiveCallback(() => setIsOpen(false));

    useOnEscapePress(isOpen ? closeModal : noop);

    return (
        <Modal isShown={isOpen} onClose={closeModal} className={classes.content}>
            <Title className={classes.title}>{dayjs(eggReward?.date).format(DATE)}</Title>
            <div>
                <Label>Blocked users</Label>
                {'  '}
                {eggReward?.cheats.length ?? 0}
            </div>
            <div className={classes.buttons}>
                <Button color="black" onClick={closeModal}>
                    Close
                </Button>
                <Button color="default" onClick={submit}>
                    Submit
                </Button>
            </div>
        </Modal>
    );
};

export default SubmitRewardModal;
