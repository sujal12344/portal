import { useTranslation } from 'react-i18next';

import { noop } from '$shared/utils';
import { EGG_DECIMALS } from '$shared/constants';

import Modal from '$/components/common/Modal';
import Title from '$/components/common/Title';
import Button from '$/components/common/Button';
import { useOnEscapePress } from '$/hooks/useToggleOpen';
import useRentalStaticKeys from '$/hooks/marketplace-rental/useRentalStaticKeys';

import classes from './GuaranteeModal.module.css';
import { getDuckRentFee } from '../../utils';

const GuaranteeModal = ({
    isOpen,
    closeModal,
    submit,
    generation = 'G',
}: {
    isOpen: boolean;
    closeModal: () => void;
    submit: () => void;
    generation?: string;
}): JSX.Element => {
    const { t } = useTranslation();
    const { depositSteps } = useRentalStaticKeys();

    useOnEscapePress(isOpen ? closeModal : noop);

    const fee = getDuckRentFee(depositSteps, generation) / EGG_DECIMALS;

    return (
        <Modal isShown={isOpen} onClose={closeModal} className={classes.content}>
            <Title className={classes.title}>{t('marketplace_rental.modal.title')}</Title>
            <p className={classes.description}>{t('marketplace_rental.modal.description1', { fee })}</p>
            <p className={classes.description}>{t('marketplace_rental.modal.description2')}</p>
            <div className={classes.button}>
                <Button fluid color="yellow" onClick={submit}>
                    {t('marketplace_rental.modal.submit', { fee })}
                </Button>
            </div>
        </Modal>
    );
};

export default GuaranteeModal;
