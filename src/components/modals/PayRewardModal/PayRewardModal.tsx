import { Label } from 'reactstrap';
import dayjs from 'dayjs';

import { noop } from '$shared/utils';
import { DECIMAL } from '$shared/constants';

import Modal from '$/components/common/Modal';
import Title from '$/components/common/Title';
import Button from '$/components/common/Button';
import { useOnEscapePress } from '$/hooks/useToggleOpen';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { AdminHuntDailyCaughtEggsReward } from '$/types/duck';
import { DATE } from '$/constants';

import classes from './PayRewardModal.module.css';

const PayRewardModal = ({
    isOpen,
    setIsOpen,
    submit,
    eggReward,
    usersCount,
    totalReward,
}: {
    isOpen: boolean;
    setIsOpen: (boolean) => void;
    eggReward: AdminHuntDailyCaughtEggsReward | undefined;
    usersCount: number;
    totalReward: number;
    submit: () => void;
}): JSX.Element => {
    const closeModal = useEffectiveCallback(() => setIsOpen(false));

    useOnEscapePress(isOpen ? closeModal : noop);

    return (
        <Modal isShown={isOpen} onClose={closeModal} className={classes.content}>
            <Title className={classes.title}>{dayjs(eggReward?.date).format(DATE)}</Title>
            <div>
                <Label>Will be paid</Label>
                {'  '}
                {usersCount ?? 0} users
            </div>
            <div>
                <Label>Total reward</Label>
                {'  '}
                {totalReward / DECIMAL.SPICE} $SPICE
            </div>
            <div className={classes.info}>*users without Ducks In Hunt will not be paid</div>
            <div className={classes.buttons}>
                <Button color="black" onClick={closeModal}>
                    Close
                </Button>
                <Button color="rose" onClick={submit}>
                    Pay
                </Button>
            </div>
        </Modal>
    );
};

export default PayRewardModal;
