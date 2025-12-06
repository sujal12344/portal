import cn from 'classnames';
import { FC, useEffect, useState } from 'react';
import { Trans } from 'react-i18next';

import { Balance } from '$shared/services/AMM-pool';
import { noop } from '$shared/utils';

import Button from '$/components/common/Button';
import Modal from '$/components/common/Modal';
import Range from '$/components/common/Range';
import Title from '$/components/common/Title';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { useOnEscapePress } from '$/hooks/useToggleOpen';

import classes from './WithdrawModal.module.css';

export type Props = {
    isOpen: boolean;
    setIsOpen: (boolean) => void;
    balances: Balance[];
    onWithdraw: (amount: number) => void;
    share: number;
    userIndexStacked: number;
};

const WithdrawModal: FC<Props> = ({ isOpen, setIsOpen, balances, onWithdraw, share, userIndexStacked }) => {
    const closeModal = useEffectiveCallback(() => setIsOpen(false));
    const [percentage, setPercentage] = useState(50);
    const [userTotalBalanceInUSD, setUserTotalBalanceInUSD] = useState(50);

    useOnEscapePress(isOpen ? closeModal : noop);

    const onRangeChange = useEffectiveCallback((value) => {
        setPercentage(value.target.value);
    });

    const [options, setOptions] = useState<Balance[]>([]);
    const priceIsBroken = options.every(({ price }) => price === 0); // a very ugly condition, but needed to cases of swap api breaks

    useEffect(() => {
        let totalBalance = 0;
        const options = balances.map((balance) => {
            totalBalance += (percentage / 100) * balance.value * share;
            return {
                ...balance,
            };
        });
        setOptions(options);
        setUserTotalBalanceInUSD(totalBalance);
    }, [percentage, balances, share]);

    const onSubmit = useEffectiveCallback(() => {
        onWithdraw(Math.ceil((percentage / 100) * userIndexStacked));
    });

    const withdrawAmount = ((percentage * userTotalBalanceInUSD) / 100).toFixed(2);
    const disabled = percentage * userTotalBalanceInUSD === 0 && !priceIsBroken;
    const valueByAsset = options.reduce((acc, pool) => {
        acc[pool.title] = ((percentage / 100) * pool.balance * share).toFixed(2);
        return acc;
    }, {});
    const assetValuesText = Object.entries(valueByAsset)
        .map(([key, value]) => `${value} ${key}`)
        .join(', ');

    return (
        <Modal
            isShown={isOpen}
            onClose={closeModal}
            className={`${classes.content} swal-modal-bg-xmas`}
            overlayClassName={classes.overlay}
        >
            <Title className={classes.title}>
                <Trans ns="PoolPage" i18nKey="withdraw_modal.title" />
            </Title>

            <div className={classes.label}>
                <div className={classes.labelInfo}>
                    <Trans ns="PoolPage" i18nKey="withdraw_modal.input_label" />
                </div>

                <div className={classes.percentage}>
                    {percentage}% <span className={classes.withdrawAmount}>($ {withdrawAmount})</span>
                </div>
            </div>

            <Range className="mt-3" min={0} step={1} max={100} defaultValue={percentage} onChange={onRangeChange} />

            <div className={classes.list}>
                {options.map((poolItem) => (
                    <div key={poolItem.title} className={classes.listItem}>
                        <div className={classes.col}>
                            <img className={classes.img} src={poolItem.cover} alt="" />
                            <div>
                                <div className={classes.assetName}>{poolItem.title}</div>
                                <div className={classes.assetWeight}>
                                    <Trans
                                        ns="PoolPage"
                                        i18nKey="withdraw_modal.share"
                                        values={{ share: poolItem.weight }}
                                    />
                                </div>
                            </div>
                        </div>
                        <div className={cn(classes.col, classes.amount)}>
                            <div>{((percentage / 100) * poolItem.balance * share).toFixed(2)}</div>
                            <div className={classes.available}>
                                <Trans
                                    ns="PoolPage"
                                    i18nKey="withdraw_modal.in_usd"
                                    values={{ available: ((percentage / 100) * poolItem.value * share).toFixed(2) }}
                                />
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            {priceIsBroken && (
                <h6 className={classes.priceError}>
                    <Trans ns="MarketplacePage" i18nKey="exchange_error" />
                </h6>
            )}
            <Button
                className={cn(classes.button, { [classes.smallText]: priceIsBroken })}
                fluid
                color="default"
                onClick={onSubmit}
                disabled={disabled}
            >
                {!priceIsBroken ? (
                    <Trans ns="PoolPage" i18nKey="withdraw_modal.submit" values={{ withdrawAmount }} />
                ) : (
                    <>
                        <Trans ns="PoolPage" i18nKey="withdraw_modal.submit" />
                        <span> {assetValuesText}</span>
                    </>
                )}
            </Button>
        </Modal>
    );
};

export default WithdrawModal;
