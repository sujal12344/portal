import { FC, useEffect, useRef, useState } from 'react';
import { Trans } from 'react-i18next';
import cn from 'classnames';

import { noop } from '$shared/utils';
import { Balance } from '$shared/services/AMM-pool';

import Modal from '$/components/common/Modal';
import Title from '$/components/common/Title';
import Button from '$/components/common/Button';
import { useOnEscapePress } from '$/hooks/useToggleOpen';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import Range from '$/components/common/Range';
import pricesBalanceService from '$/services/api/prices-and-balance';
import useAuth from '$/hooks/useAuth';

import classes from './DepositModal.module.css';

export type Props = {
    isOpen: boolean;
    setIsOpen: (boolean) => void;
    balances: Balance[];
    onDeposit: (payments: Array<{ assetId: string; amount: number }>) => void;
};

const DepositModal: FC<Props> = ({ isOpen, setIsOpen, balances, onDeposit }) => {
    const closeModal = useEffectiveCallback(() => setIsOpen(false));
    const [percentage, setPercentage] = useState(50);
    const [userTotalBalanceInUSD, setUserTotalBalanceInUSD] = useState(50);
    const { userAddress } = useAuth();
    const minValueId = useRef(0);

    useOnEscapePress(isOpen ? closeModal : noop);

    const onRangeChange = useEffectiveCallback((value) => {
        setPercentage(value.target.value);
    });

    const [options, setOptions] = useState<Array<Balance & { available }>>([]);

    useEffect(() => {
        pricesBalanceService.getUserTokensBalance(userAddress).then((userBalances) => {
            let totalBalance = 0;
            const options = balances.map((balance) => {
                const { balance: available = 0, price = 0 } =
                    userBalances.find(
                        (userBalance) =>
                            userBalance.assetId === balance.assetId ||
                            (userBalance.assetId === null && balance.assetId === 'WAVES'),
                    ) ?? {};
                totalBalance += available * price;
                return {
                    available,
                    ...balance,
                };
            });
            const arr = options.map((options) => options.available);
            minValueId.current = arr.indexOf(Math.min(...arr));

            setOptions(options);
            setUserTotalBalanceInUSD(totalBalance);
        });
    }, [userAddress, balances]);

    const onSubmit = useEffectiveCallback(() => {
        const payments = [
            {
                assetId: options[0].assetId,
                amount: Math.ceil(
                    ((options[0].available * percentage) / 100) * balances[0].index * balances[0].decimals,
                ),
            },
        ];
        for (let i = 1; i < options.length; i++) {
            payments.push({
                assetId: options[i].assetId,
                amount: Math.ceil(payments[0].amount * options[i].index),
            });
        }
        onDeposit(payments);
    });

    const depositAmount = ((percentage * userTotalBalanceInUSD) / 100).toFixed(4);
    const noAvailable = options.some((option) => option.available === 0);
    const disabled = percentage * userTotalBalanceInUSD === 0 || noAvailable;

    return (
        <Modal isShown={isOpen} onClose={closeModal} className={classes.content} overlayClassName={classes.overlay}>
            <Title className={classes.title}>
                <Trans i18nKey="pool.deposit_modal.title" />
            </Title>

            <div className={classes.label}>
                <div className={classes.labelInfo}>
                    <Trans i18nKey="pool.deposit_modal.input_label" />
                </div>

                <div className={classes.percentage}>
                    {percentage}% <span className={classes.depositAmount}>($ {depositAmount})</span>
                </div>
            </div>

            <Range
                className="mt-3"
                min={0}
                step={1}
                max={100}
                disabled={noAvailable}
                defaultValue={percentage}
                onChange={onRangeChange}
            />

            <div className={classes.list}>
                {options.map((poolItem, i) => (
                    <div key={poolItem.title} className={cn(classes.listItem, !poolItem.available && classes.warning)}>
                        <div className={classes.col}>
                            <img className={classes.img} src={poolItem.cover} alt="" />
                            <div>
                                <div className={classes.assetName}>{poolItem.title}</div>
                                <div className={classes.assetWeight}>
                                    <Trans i18nKey="pool.deposit_modal.share" values={{ share: poolItem.weight }} />
                                </div>
                            </div>
                        </div>
                        {i === minValueId.current ? (
                            <div className={cn(classes.col, classes.amount)}>
                                <div>{(((percentage * poolItem.available) / 100) * poolItem.index).toFixed(2)}</div>
                                <div className={classes.available}>
                                    <Trans
                                        i18nKey="pool.deposit_modal.available"
                                        values={{ available: poolItem.available.toFixed(4) }}
                                    />
                                </div>
                            </div>
                        ) : (
                            <div className={cn(classes.col, classes.amount)}>
                                <div>
                                    {(
                                        ((percentage * options[minValueId.current].available) / 100) *
                                        options[minValueId.current].index *
                                        poolItem.index
                                    ).toFixed(2)}
                                </div>
                                <div className={classes.available}>
                                    <Trans
                                        i18nKey="pool.deposit_modal.available"
                                        values={{ available: poolItem.available.toFixed(4) }}
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>

            <Button className={classes.button} fluid color="default" onClick={onSubmit} disabled={disabled}>
                <Trans i18nKey="pool.deposit_modal.submit" values={{ depositAmount }} />
            </Button>
        </Modal>
    );
};

export default DepositModal;
