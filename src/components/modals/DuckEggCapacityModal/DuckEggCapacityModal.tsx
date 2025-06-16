import { Trans, useTranslation } from 'react-i18next';

import { DUCK_INCREASE_CAPACITY_LIMIT } from '$shared/constants';
import { noop, stringifyFloat } from '$shared/utils';

import Button from '$/components/common/Button';
import Input from '$/components/common/Input';
import Modal from '$/components/common/Modal';
import Range from '$/components/common/Range';
import Text from '$/components/common/Text';
import Title from '$/components/common/Title';
import { useSubmitOnEnterPress } from '$/hooks/form-elements';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { useOnEscapePress } from '$/hooks/useToggleOpen';
import useDuckIncreaseCapacity from '$/pages/DuckPage/smarties/InDuckHunt/hooks/useDuckIncreaseCapacity';

import classes from './DuckEggCapacityModal.module.css';
import { fixFloat } from '$/utils/formatNumber';
import { toEggs } from '$shared/domain/amounts';

interface DuckEggCapacityModalProps {
    children: JSX.Element;
    currentCapacity: number;
    initialTotalCapacity: number;
    duckId: string;
    isOpen: boolean;
    setIsOpen: (value: boolean) => void;
}

const DuckEggCapacityModal = ({
    children,
    currentCapacity,
    initialTotalCapacity,
    duckId,
    isOpen,
    setIsOpen,
}: DuckEggCapacityModalProps): JSX.Element => {
    const { t } = useTranslation();

    const { submit, rangeRef, onRangeChange, onInputChange, paymentAmount, eggsSaved, capacity, loading } =
        useDuckIncreaseCapacity({
            currentCapacity,
            initialTotalCapacity,
            duckId,
            setIsOpen,
        });

    const closeModal = useEffectiveCallback(() => setIsOpen(false));
    useSubmitOnEnterPress(submit);
    useOnEscapePress(isOpen ? closeModal : noop);

    const min = currentCapacity + 1;
    const max = currentCapacity + DUCK_INCREASE_CAPACITY_LIMIT;
    const disabled = loading;
    const formattedAmount = fixFloat(toEggs(paymentAmount), { maxDecimals: 4 });
    const formattedEggsSaved = fixFloat(toEggs(eggsSaved), { maxDecimals: 4 });

    return (
        <Modal isShown={isOpen} onClose={closeModal} className={classes.content} overlayClassName={classes.overlay}>
            <Title className={classes.title}>
                <Trans i18nKey="duckpage.main_tab.in_duck_hunt.modal.increase_capacity" />
            </Title>
            <Text className={classes.text} block size="small">
                {children}
            </Text>
            <Input
                name="capacity"
                label={t('duckpage.main_tab.in_duck_hunt.modal.eggs_capacity')}
                type="number"
                placeholder={String(min)}
                min={min}
                step={1}
                max={max}
                value={stringifyFloat(capacity)}
                onChange={onInputChange}
            />

            <Range
                ref={rangeRef}
                className="mt-3"
                min={min}
                step={1}
                max={max}
                defaultValue={capacity}
                onChange={onRangeChange}
            />

            <div className={classes.buttons}>
                <Button color="black" onClick={closeModal}>
                    <Trans i18nKey="duckpage.main_tab.in_duck_hunt.modal.close" />
                </Button>
                <Button color="default" onClick={submit} disabled={disabled}>
                    {Number(formattedAmount) > 0 && `${formattedAmount} EGG `}
                    {Number(formattedAmount) > 0 && Number(formattedEggsSaved) > 0 && (
                        <>
                            {t('common.and')}
                            <br />
                        </>
                    )}
                    {Number(formattedEggsSaved) && `${formattedEggsSaved} vEGG`}
                </Button>
            </div>
        </Modal>
    );
};

export default DuckEggCapacityModal;
