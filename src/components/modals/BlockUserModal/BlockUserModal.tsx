import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FormGroup, Label } from 'reactstrap';

import { CheatReasonsEnum, CheatReasonsEsEnum, CheatReasonsRuEnum } from '$shared/types/hunt';
import { noop } from '$shared/utils';

import Dropdown from '$/components/Dropdown';
import Button from '$/components/common/Button';
import Modal from '$/components/common/Modal';
import Title from '$/components/common/Title';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { useOnEscapePress } from '$/hooks/useToggleOpen';
import { AdminUserWithEggs } from '$/types/duck';

import classes from './BlockUserModal.module.scss';

const lang = localStorage.getItem('i18nextLng') || 'en';

let selectedEnum: typeof CheatReasonsEnum | typeof CheatReasonsRuEnum | typeof CheatReasonsEsEnum;

if (lang === 'es') {
    selectedEnum = CheatReasonsEsEnum;
} else if (lang === 'ru') {
    selectedEnum = CheatReasonsRuEnum;
} else {
    selectedEnum = CheatReasonsEnum;
}

const reasons = Object.values(selectedEnum).map((value) => ({
    name: String(value),
    title: String(value),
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
    submit: ({
        reason,
        user,
    }: {
        reason: CheatReasonsEnum | CheatReasonsEsEnum | CheatReasonsRuEnum;
        user: AdminUserWithEggs;
    }) => void;
}): JSX.Element => {
    const [reason, setReason] = useState<CheatReasonsEnum | CheatReasonsEsEnum | CheatReasonsRuEnum>(
        selectedEnum?.FakeLocation,
    );
    const closeModal = useEffectiveCallback(() => setIsOpen(false));
    const { t } = useTranslation('AdminPages');

    useOnEscapePress(isOpen ? closeModal : noop);

    const onSubmit = useEffectiveCallback(() => user && submit({ reason, user }));
    const onReasonSelect = useEffectiveCallback((e) => setReason(e.currentTarget.name as CheatReasonsEnum));

    return (
        <Modal isShown={isOpen} onClose={closeModal} className={classes.content}>
            <Title className={classes.title}>{t('block_user_modal.block_user')}</Title>
            <div>
                <Label>{t('block_user_modal.user_address')}</Label>
                {user?.userAddress}
            </div>
            <div>
                <Label>{t('block_user_modal.reward_amount')} </Label>
                {'  '}
                {user?.reward}$
            </div>
            <FormGroup>
                <Label>{t('block_user_modal.block_reason')}</Label>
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
                    {t('block_user_modal.close')}
                </Button>
                <Button color="default" onClick={onSubmit}>
                    {t('block_user_modal.block')}
                </Button>
            </div>
        </Modal>
    );
};

export default BlockUserModal;
