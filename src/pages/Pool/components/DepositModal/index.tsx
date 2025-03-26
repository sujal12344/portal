import cn from 'classnames';
import { FC, useEffect, useRef, useState } from 'react';
import { Trans } from 'react-i18next';

import { Balance } from '$shared/services/AMM-pool';
import { noop } from '$shared/utils';

import Button from '$/components/common/Button';
import Modal from '$/components/common/Modal';
import Range from '$/components/common/Range';
import Title from '$/components/common/Title';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { useOnEscapePress } from '$/hooks/useToggleOpen';
import pricesBalanceService from '$/services/api/prices-and-balance';

import classes from './DepositModal.module.css';

type Props = {
    isOpen: boolean;
    setIsOpen: (boolean) => void;
    balances: Balance[];
    onDeposit: (payments: Array<{ assetId: string; amount: number }>) => void;
};

const DepositModal: FC<Props> = ({ isOpen, setIsOpen, balances, onDeposit }) => {
    const closeModal = useEffectiveCallback(() => setIsOpen(false));
    const [percentage, setPercentage] = useState(50);
    const [depositAmount, setDepositAmount] = useState(0);
    const { userAddress } = useAuth();
    const minValueId = useRef(0);

    useOnEscapePress(isOpen ? closeModal : noop);

    const onRangeChange = useEffectiveCallback((value) => {
        setPercentage(value.target.value);
    });

    const [options, setOptions] = useState<Array<Balance & { available }>>([]);
    const priceIsBroken = options.every(({ price }) => price === 0); // a very ugly condition, but needed to cases of swap api breaks

    useEffect(() => {
        const totalBalance = options.reduce((acc, { price, available, index }, i) => {
            if (i === minValueId.current) {
                return acc + ((percentage * available) / 100) * price;
            }
            return (
                acc +
                ((percentage * options[minValueId.current].available) / 100) *
                    index *
                    (1 / options[minValueId.current].index) *
                    price
            );
        }, 0);

        setDepositAmount(totalBalance);
    }, [percentage, options]);

    useEffect(() => {
        pricesBalanceService.getUserTokensBalance(userAddress).then((userBalances) => {
            const options = balances.map((balance) => {
                const { balance: available = 0 } =
                    userBalances.find(
                        (userBalance) =>
                            userBalance.assetId === balance.assetId ||
                            (userBalance.assetId === null && balance.assetId === 'WAVES'),
                    ) ?? {};

                return {
                    available,
                    ...balance,
                    price: balance.price,
                };
            });
            const arr = options.map((options) => options.available);
            minValueId.current = arr.indexOf(Math.min(...arr));
            setOptions(options);
        });
    }, [userAddress, balances]);

    const onSubmit = useEffectiveCallback(() => {
        const payments = [
            {
                assetId: options[minValueId.current].assetId,
                amount: Math.ceil(
                    ((options[minValueId.current].available * percentage) / 100) *
                        balances[minValueId.current].decimals,
                ),
            },
        ];
        for (let i = 0; i < options.length; i++) {
            if (i === minValueId.current) {
                continue;
            }
            payments.push({
                assetId: options[i].assetId,
                amount: Math.ceil(payments[0].amount * options[i].index * (1 / options[minValueId.current].index)),
            });
        }
        onDeposit(payments);
    });

    const noAvailable = options.some((option) => option.available === 0);
    const disabled = noAvailable;
    const valueByAsset = options
        .filter(
            (poolItem) =>
                poolItem.available &&
                ((percentage * options[minValueId.current].available) / 100) *
                    poolItem.index *
                    (1 / options[minValueId.current].index) <=
                    poolItem.available,
        )
        .reduce((acc, pool) => {
            acc[pool.title] = ((percentage * pool.available) / 100).toFixed(2);
            return acc;
        }, {});
    const assetValuesText = Object.entries(valueByAsset)
        .map(([key, value]) => `${value} ${key}`)
        .join(', ');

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
                    {percentage}% <span className={classes.depositAmount}>($ {depositAmount.toFixed(4)})</span>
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
                    <div
                        key={poolItem.title}
                        className={cn(
                            classes.listItem,
                            (!poolItem.available ||
                                (poolItem.title === 'WAVES'
                                    ? (percentage * poolItem.available) / 100 > poolItem.available
                                    : ((percentage * poolItem.available) / 100) *
                                          poolItem.index *
                                          (1 / poolItem.index) >
                                      poolItem.available)) &&
                                classes.warning,
                        )}
                    >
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
                                <div>{((percentage * poolItem.available) / 100).toFixed(2)}</div>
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
                                        poolItem.index *
                                        (1 / options[minValueId.current].index)
                                    ).toFixed(4)}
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
            {priceIsBroken && (
                <h6 className={classes.priceError}>
                    <Trans i18nKey="marketplace.exchange_error" />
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
                    <Trans i18nKey="pool.deposit_modal.submit" values={{ depositAmount: depositAmount.toFixed(4) }} />
                ) : (
                    <>
                        <Trans i18nKey="pool.deposit_modal.submit" />
                        <span> {assetValuesText}</span>
                    </>
                )}
            </Button>
        </Modal>
    );
};

export default DepositModal;
