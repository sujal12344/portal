import cn from 'classnames';
import { FC, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Balance } from '$shared/services/AMM-pool';
import { noop } from '$shared/utils';

import Button from '$/components/common/Button';
import Modal from '$/components/common/Modal';
import Range from '$/components/common/Range';
import Title from '$/components/common/Title';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { useOnEscapePress } from '$/hooks/useToggleOpen';

import classes from './DepositModal.module.css';
import useUserTokensBalance from '../../hooks/useUserTokensBalance';

type Props = {
    isOpen: boolean;
    setIsOpen: (boolean) => void;
    balances: Balance[];
    onDeposit: (payments: Array<{ assetId: string; amount: number }>) => void;
};

const DepositModal: FC<Props> = ({ isOpen, setIsOpen, balances, onDeposit }) => {
    const { t } = useTranslation('PoolPage');
    const { userAddress } = useAuth();
    const closeModal = useEffectiveCallback(() => setIsOpen(false));
    const [percentage, setPercentage] = useState(50);
    const [depositAmount, setDepositAmount] = useState(0);
    const [options, setOptions] = useState<Array<Balance & { available: number }>>([]);
    const [smallerIndexAsset, setSmallerIndexAsset] = useState<Balance & { available: number }>();
    const { data: userBalances } = useUserTokensBalance(userAddress);

    useOnEscapePress(isOpen ? closeModal : noop);

    const onRangeChange = useEffectiveCallback((e) => {
        setPercentage(Number(e.target.value));
    });

    const findLowestPriceRange = useMemo(() => {
        const lowestPriceArr = options.map((option) => {
            const defineLowestPercentageAssetAmount = () => {
                if (smallerIndexAsset?.assetKey === option.assetKey) {
                    return (option.available * 1) / 100;
                }
                if (smallerIndexAsset) {
                    return ((smallerIndexAsset?.available * 1) / 100) * option.index * (1 / smallerIndexAsset?.index);
                }

                return 0;
            };
            return option.available / defineLowestPercentageAssetAmount();
        });
        const lowestPrice = Math.min(...lowestPriceArr);
        return 100 / lowestPrice;
    }, [options, smallerIndexAsset]);

    const defineAssetAmount = (option: Balance & { available: number }): number => {
        if (smallerIndexAsset?.assetKey === option.assetKey) {
            return (option.available * (percentage / findLowestPriceRange)) / 100;
        }
        if (smallerIndexAsset) {
            return (
                ((smallerIndexAsset?.available * (percentage / findLowestPriceRange)) / 100) *
                option.index *
                (1 / smallerIndexAsset?.index)
            );
        }

        return 0;
    };

    useEffect(() => {
        if (options.length > 0) {
            const priceZero = options.every((opt) => opt.price === 0);
            if (priceZero) {
                console.warn('[DepositModal] All asset prices are zero', { options });
            }
            if (options.some((opt) => isNaN(opt.price))) {
                console.warn('[DepositModal] Some asset prices are NaN', { options });
            }
        }
    }, [options]);

    useEffect(() => {
        const totalBalance = options.reduce((acc, option) => {
            const amount = defineAssetAmount(option);
            return acc + amount * option.price;
        }, 0);
        if (isNaN(totalBalance) || totalBalance === 0) {
            console.warn('[DepositModal] Deposit amount is NaN or zero', { options, totalBalance });
        }
        setDepositAmount(totalBalance);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [percentage, options, smallerIndexAsset, findLowestPriceRange]);

    useEffect(() => {
        const updatedOptions = balances.map((balance) => {
            const userToken = userBalances?.find(
                (ub) => ub.assetId === balance.assetId || (ub.assetId === null && balance.assetId === 'WAVES'),
            );
            return {
                ...balance,
                available: userToken?.balance ?? 0,
            };
        });

        setOptions(updatedOptions);
    }, [balances, userAddress, userBalances]);

    useEffect(() => {
        if (options.length > 0) {
            const smallerIndex = options?.reduce((min, current) => {
                return current.index < min.index ? current : min;
            });
            setSmallerIndexAsset(smallerIndex);
        }
    }, [options]);

    const onSubmit = useEffectiveCallback(() => {
        const payments = options.map((option) => ({
            assetId: option.assetId,
            amount: Math.ceil(defineAssetAmount(option) * (option.decimals || 1)),
        }));
        onDeposit(payments);
    });

    const disabled = options.some((option) => option.available === 0);

    const priceIsBroken = options.every(({ price }) => price === 0);

    const valueByAsset = options.reduce<Record<string, string>>((acc, option) => {
        const value = defineAssetAmount(option).toFixed(2);

        acc[option.title] = value;
        return acc;
    }, {});

    const assetValuesText = Object.entries(valueByAsset)
        .map(([key, value]) => `${value} ${key}`)
        .join(', ');

    return (
        <Modal isShown={isOpen} onClose={closeModal} className={classes.content} overlayClassName={classes.overlay}>
            <Title className={classes.title}>{t('deposit_modal.title')}</Title>

            <div className={classes.label}>
                <div className={classes.labelInfo}>{t('deposit_modal.input_label')}</div>
                <div className={classes.percentage}>
                    {percentage}% <span className={classes.depositAmount}>($ {depositAmount.toFixed(4)})</span>
                </div>
            </div>

            <Range
                className="mt-3"
                min={0}
                step={1}
                max={100}
                disabled={disabled}
                defaultValue={percentage}
                onChange={onRangeChange}
            />

            <div className={classes.list}>
                {options.map((option) => (
                    <div key={option.title} className={cn(classes.listItem, option.available === 0 && classes.warning)}>
                        <div className={classes.col}>
                            <img className={classes.img} src={option.cover} alt="" />
                            <div>
                                <div className={classes.assetName}>{option.title}</div>
                                <div className={classes.assetWeight}>
                                    {t('deposit_modal.share', { share: option.weight.toFixed(2) || '0.00' })}
                                </div>
                            </div>
                        </div>
                        <div className={cn(classes.col, classes.amount)}>
                            <div> {defineAssetAmount(option).toFixed(4)}</div>
                            <div className={classes.available}>
                                {t('deposit_modal.available', { available: option.available.toFixed(4) })}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {priceIsBroken && (
                <h6 className={classes.priceError}>
                    {t('marketplace.exchange_error')}
                    <br />
                    <span style={{ color: 'orange' }}>
                        Unable to load dollar values for assets. Please check your internet connection or try again
                        later.
                    </span>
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
                    t('deposit_modal.submit', { depositAmount: depositAmount.toFixed(4) })
                ) : (
                    <>
                        {t('deposit_modal.submit')}
                        <span> {assetValuesText}</span>
                    </>
                )}
            </Button>
        </Modal>
    );
};

export default DepositModal;
