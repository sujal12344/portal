import { Trans, useTranslation } from 'react-i18next';

import { noop, roundUp, stringifyFloat } from '$shared/utils';
import { DUCK_INCREASE_CAPACITY_LIMIT } from '$shared/constants';
import { toEggs } from '$shared/domain/amounts';

import Modal from '$/components/common/Modal';
import Title from '$/components/common/Title';
import Text from '$/components/common/Text';
import Input from '$/components/common/Input';
import Button from '$/components/common/Button';
import { useOnEscapePress } from '$/hooks/useToggleOpen';
import { useSubmitOnEnterPress } from '$/hooks/form-elements';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import Range from '$/components/common/Range';
import useDuckIncreaseCapacity from '$/pages/DuckPage/smarties/InDuckHunt/hooks/useDuckIncreaseCapacity';
import useDiscountedPrice from '$/hooks/balances/useDiscountedPrice';

import classes from './DuckEggCapacityModal.module.css';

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

    const { submit, rangeRef, onRangeChange, onInputChange, paymentAmount, capacity, loading } =
        useDuckIncreaseCapacity({
            currentCapacity,
            initialTotalCapacity,
            duckId,
            setIsOpen,
        });

    const closeModal = useEffectiveCallback(() => setIsOpen(false));
    useSubmitOnEnterPress(submit);
    useOnEscapePress(isOpen ? closeModal : noop);
    const { discountedPrice, spentCoupons } = useDiscountedPrice(roundUp(paymentAmount));
    const min = currentCapacity + 1;
    const max = currentCapacity + DUCK_INCREASE_CAPACITY_LIMIT;
    const disabled = loading;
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
                    {toEggs(discountedPrice)} EGG <br />
                    {toEggs(spentCoupons)} SAVED
                </Button>
            </div>
        </Modal>
    );
};

export default DuckEggCapacityModal;
