import { useTranslation } from 'react-i18next';

import { ICachedMarketplaceDuck } from '$shared/types';
import { noop } from '$shared/utils';

import DuckCoverContent from '$/components/Cards/DuckV2/DuckCoverContent';
import Button from '$/components/common/Button';
import Modal from '$/components/common/Modal';
import Title from '$/components/common/Title';
import { useDuckParams } from '$/hooks/duck';
import { useOnEscapePress } from '$/hooks/useToggleOpen';

import classes from './RentSuccessModal.module.css';

const RentSuccessModal = ({
    isOpen,
    closeModal,
    duck,
}: {
    isOpen: boolean;
    closeModal: () => void;
    duck: ICachedMarketplaceDuck;
}): JSX.Element => {
    const { t } = useTranslation();

    useOnEscapePress(isOpen ? closeModal : noop);

    const { duckDetails, genoType } = useDuckParams(duck, { cacheTs: 0 }) || {};
    const { name: title, image } = duckDetails || {};

    return (
        <Modal isShown={isOpen} onClose={closeModal} className={classes.content}>
            <Title className={classes.title}>{t('marketplace_rental.modal.success_title')}</Title>
            <div>
                <DuckCoverContent genoType={genoType} image={image} title={title} />
            </div>
            <p className={classes.name}>{title}</p>
            <div className={classes.button}>
                <Button fluid color="yellow" onClick={closeModal}>
                    {t('marketplace_rental.modal.continue')}
                </Button>
            </div>
        </Modal>
    );
};

export default RentSuccessModal;
