import dayjs from 'dayjs';
import { Label } from 'reactstrap';

import { noop } from '$shared/utils';
import { useTranslation } from 'react-i18next';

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
    const { t } = useTranslation('AdminPages');

    useOnEscapePress(isOpen ? closeModal : noop);

    return (
        <Modal isShown={isOpen} onClose={closeModal} className={classes.content}>
            <Title className={classes.title}>{dayjs(eggReward?.date).format(DATE)}</Title>
            <div>
                <Label>{t('submit_reward_modal.blocked_users')}</Label>
                {'  '}
                {eggReward?.cheats.length ?? 0}
            </div>
            <div className={classes.buttons}>
                <Button color="black" onClick={closeModal}>
                    {t('block_user_modal.close')}
                </Button>
                <Button color="default" onClick={submit}>
                    {t('submit_reward_modal.submit')}
                </Button>
            </div>
        </Modal>
    );
};

export default SubmitRewardModal;
