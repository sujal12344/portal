import React, { FC, useCallback } from 'react';
import { useRecoilState } from 'recoil';
import { useTranslation } from 'react-i18next';

import type { CollectiveFarmBalance } from '$shared/services/prices-and-balance';
import { noop } from '$shared/utils';

import Title from '$/components/common/Title';
import Range from '$/components/common/Range';
import Button from '$/components/common/Button';
import Modal from '$/components/common/Modal';
import { useOnEscapePress } from '$/hooks/useToggleOpen';

import useUnlockFarmTokens from './hooks';
import { useSliderHandler } from '../hooks';
import { isUnlockModalOpenAtom } from '../state';
import classes from './UnlockModal.module.scss';

interface IProps {
    collectiveFarmBalance: CollectiveFarmBalance;
}

const UnlockModal: FC<IProps> = ({ collectiveFarmBalance }) => {
    const { contract, cover, staked = 0, title } = collectiveFarmBalance;
    const { t } = useTranslation();

    const { value, rangeRef, inputRef, onRangeChange, onInputChange } = useSliderHandler({ limit: staked });

    const [isOpen, setIsOpen] = useRecoilState(isUnlockModalOpenAtom(contract));
    const closeModal = useCallback(() => setIsOpen(false), [setIsOpen]);

    const unlock = useUnlockFarmTokens(collectiveFarmBalance, value);

    useOnEscapePress(isOpen ? closeModal : noop);

    return (
        <Modal isShown={isOpen} className={classes.modal} onClose={closeModal}>
            <Title as="h3" className={classes.title}>
                {t('balance.unlock_modal.title')}
            </Title>

            <p className={classes.farmName}>
                {cover && <img className={classes.cover} src={cover} alt="cover" />}
                {title}
            </p>

            <input
                className={classes.input}
                ref={inputRef}
                type="number"
                min={0}
                max={staked}
                step={0.00000001}
                value={value}
                onInput={onInputChange}
            />

            <Range
                className={classes.range}
                ref={rangeRef}
                min={0}
                max={staked}
                step={0.00000001}
                defaultValue={value}
                onChange={onRangeChange}
            />

            <Button fluid size="big" onClick={unlock}>
                {t('balance.unlock_modal.button')}
            </Button>
        </Modal>
    );
};

export default UnlockModal;
