import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';
import { Label } from 'reactstrap';

import { DECIMAL } from '$shared/constants';
import { noop } from '$shared/utils';

import Button from '$/components/common/Button';
import Modal from '$/components/common/Modal';
import Title from '$/components/common/Title';
import { DATE } from '$/constants';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { useOnEscapePress } from '$/hooks/useToggleOpen';
import { AdminHuntDailyCaughtEggsReward } from '$/types/duck';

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
    const { t } = useTranslation('AdminPages');
    const closeModal = useEffectiveCallback(() => setIsOpen(false));

    useOnEscapePress(isOpen ? closeModal : noop);

    return (
        <Modal isShown={isOpen} onClose={closeModal} className={classes.content}>
            <Title className={classes.title}>{dayjs(eggReward?.date).format(DATE)}</Title>
            <div>
                <Label>{t('pay_reward_modal.will_be_paid')}</Label>
                {'  '}
                {usersCount ?? 0} {t('pay_reward_modal.users')}
            </div>
            <div>
                <Label>{t('pay_reward_modal.total_reward')}</Label>
                {'  '}
                {totalReward / DECIMAL.SPICE} $SPICE
            </div>
            <div className={classes.info}>{t('pay_reward_modal.warning')}</div>
            <div className={classes.buttons}>
                <Button color="black" onClick={closeModal}>
                    {t('block_user_modal.close')}
                </Button>
                <Button color="rose" onClick={submit}>
                    {t('pay_reward_modal.pay')}
                </Button>
            </div>
        </Modal>
    );
};

export default PayRewardModal;
