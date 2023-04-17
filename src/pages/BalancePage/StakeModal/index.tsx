import React, { FC, useCallback } from 'react';
import { useRecoilState } from 'recoil';
import { useTranslation } from 'react-i18next';

import type { CollectiveFarmBalance } from '$shared/services/prices-and-balance';
import { noop } from '$shared/utils';

import Title from '$/components/common/Title';
import Range from '$/components/common/Range';
import Modal from '$/components/common/Modal';
import Button from '$/components/common/Button';
import { getUnstaked } from '$/services/collective-farms';
import { useOnEscapePress } from '$/hooks/useToggleOpen';

import useStakeFarmTokens from './hooks';
import { useSliderHandler } from '../hooks';
import { isStakeModalOpenAtom } from '../state';
import classes from './StakeModal.module.scss';

interface IProps {
    collectiveFarmBalance: CollectiveFarmBalance;
}

const StakeModal: FC<IProps> = ({ collectiveFarmBalance }) => {
    const { contract, cover, apy = 0, title } = collectiveFarmBalance;
    const unstaked = getUnstaked(collectiveFarmBalance);
    const { t } = useTranslation();

    const { value, rangeRef, inputRef, onRangeChange, onInputChange } = useSliderHandler({ limit: unstaked });

    const [isOpen, setIsOpen] = useRecoilState(isStakeModalOpenAtom(contract));
    const closeModal = useCallback(() => setIsOpen(false), [setIsOpen]);

    const stake = useStakeFarmTokens(collectiveFarmBalance, value);

    useOnEscapePress(isOpen ? closeModal : noop);

    return (
        <Modal isShown={isOpen} className={classes.modal} onClose={closeModal}>
            <p className={classes.farmName}>
                {cover && <img className={classes.cover} src={cover} alt="cover" />}
                {title}
            </p>

            <Title as="h3" className={classes.title}>
                {t('balance.stake_modal.title')}
            </Title>

            <p className={classes.text}>{t('balance.stake_modal.text')}.</p>

            <input
                className={classes.input}
                ref={inputRef}
                type="number"
                min={0}
                max={unstaked}
                step={0.00000001}
                value={value}
                onInput={onInputChange}
            />

            <Range
                className={classes.range}
                ref={rangeRef}
                min={0}
                max={unstaked}
                step={0.00000001}
                defaultValue={value}
                onChange={onRangeChange}
            />

            <Button fluid size="big" className={classes.button} onClick={stake}>
                {t('balance.stake_modal.button')}
            </Button>

            <p className={classes.staking}>{t('balance.stake_modal.staking')}</p>

            {((value / 100) * apy).toFixed(8)}
        </Modal>
    );
};

export default StakeModal;
