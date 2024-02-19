import React, { FC, useCallback, useState } from 'react';
import { useRecoilState } from 'recoil';
import { useTranslation } from 'react-i18next';

import { noop } from '$shared/utils';

import Title from '$/components/common/Title';
import Range from '$/components/common/Range';
import Modal from '$/components/common/Modal';
import Button from '$/components/common/Button';
import { useOnEscapePress } from '$/hooks/useToggleOpen';
import useAuth from '$/hooks/useAuth';
import { usePeteStakedToken } from '$/hooks/pete/usePete';
import peteService from '$/services/api/pete';

import { useBalance, usePetesHandler, useSliderHandler } from '../hooks';
import { isPeteStakeAtom, isPeteStakeModalOpenAtom } from '../state';
import classes from './PeteStakeModal.module.scss';

const PeteStakeModal: FC = () => {
    const { t } = useTranslation();
    const { handleStake, handleUnstake } = usePetesHandler();
    const [isPeteStake, setIsPeteStake] = useRecoilState(isPeteStakeAtom(1));
    const { userAddress } = useAuth();
    const { data: staked } = usePeteStakedToken(userAddress);
    const { data } = useBalance('PETE');
    const { balance } = data ?? { balance: 0 };
    const { rangeRef, inputRef, onRangeChange, onInputChange } = useSliderHandler({ limit: staked });
    const [isPeteOpen, setIsPeteOpen] = useRecoilState(isPeteStakeModalOpenAtom(1));
    const stakedMaxValue = staked !== undefined ? staked / 1e8 : 0;

    const [value, setValue] = useState(0);

    const closeModal = useCallback(() => {
        setIsPeteOpen(false);
        setIsPeteStake(false);
    }, [setIsPeteOpen, setIsPeteStake]);
    const maxValue = () => (isPeteStake ? balance : stakedMaxValue);
    const handleClickStake = () => {
        const fixedValue = value * 1e8;
        if (fixedValue === 0 || maxValue() === 0) return;
        isPeteStake ? handleStake(fixedValue) : handleUnstake(fixedValue);
    };
    const peteImg = peteService.getPeteImage();
    useOnEscapePress(isPeteOpen ? closeModal : noop);
    const translationPeteModal = isPeteStake ? 'pete_stake_modal' : 'pete_unstake_modal';

    const onValueChange = (functionChange) => (e) => {
        setValue(e.target.value);
        functionChange(e);
    };

    return (
        <Modal isShown={isPeteOpen} className={classes.modal} onClose={closeModal}>
            <p className={classes.farmName}>
                <img className={classes.cover} src={peteImg} alt="cover" />
            </p>

            <Title as="h3" className={classes.title}>
                {t(`balance.${translationPeteModal}.title`)}
            </Title>

            <p className={classes.text}>{t(`balance.${translationPeteModal}.text`)}.</p>

            <input
                className={classes.input}
                ref={inputRef}
                type="number"
                min={0}
                max={maxValue()}
                step={0.00000001}
                value={value}
                onInput={onValueChange(onInputChange)}
            />

            <Range
                className={classes.range}
                ref={rangeRef}
                min={0}
                max={maxValue()}
                step={0.00000001}
                defaultValue={value}
                onChange={onValueChange(onRangeChange)}
            />

            <Button fluid size="big" className={classes.button} onClick={handleClickStake}>
                {t(`balance.${translationPeteModal}.button`)}
            </Button>

            <p className={classes.staking}>{t(`balance.${translationPeteModal}.staking`)}</p>
        </Modal>
    );
};

export default PeteStakeModal;
