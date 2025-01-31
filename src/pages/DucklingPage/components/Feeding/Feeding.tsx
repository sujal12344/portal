import cn from 'classnames';
import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { useRecoilValue } from 'recoil';

import DECIMALS from '$shared/domain/decimals';

import Button from '$/components/common/Button';
import Range from '$/components/common/Range';
import Spinner from '$/components/common/Spinner';
import { useSpiceBalance } from '$/hooks/balances';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useRangeWithInput from '$/hooks/useRangeWithInput';
import { omitZeros } from '$/utils/formatNumber';

import { isFeedingAtom } from '../../state';
import classes from './Feeding.module.css';

interface Props {
    tokenName: string;
    feedLimit: number;
    isHidden: boolean;
    calculateNewLevel: (paymentValue: number) => string | number;
    onFeed: (paymentValue: number) => void;
}

const Feeding = (props: Props): JSX.Element => {
    const { tokenName, feedLimit, calculateNewLevel, isHidden, onFeed } = props;
    const { t } = useTranslation();
    const [paymentValue, setPaymentValue] = useState(0);
    const isFeeding = useRecoilValue(isFeedingAtom);
    const { data: balanceWithDecimals = 0 } = useSpiceBalance();
    const balance = balanceWithDecimals / DECIMALS.SPICE;

    const { rangeRef, inputRef, onRangeChange, onInputChange } = useRangeWithInput((e) => {
        const newValue = parseFloat(e.currentTarget.value);

        if (rangeRef.current?.value && inputRef.current?.value && newValue > balance) {
            rangeRef.current.value = String(balance);
            inputRef.current.value = String(balance);
        }
        setPaymentValue(
            Number.isNaN(newValue) || newValue > feedLimit || newValue > balance
                ? Math.min(feedLimit, balance)
                : newValue,
        );
    });
    const feed = useEffectiveCallback(() => {
        onFeed(paymentValue);
    });
    const formDisabled = feedLimit === 0;
    const buttonText = paymentValue
        ? `${t('duckling_page.grow_up_to')} ${calculateNewLevel(paymentValue)}`
        : t('duckling_page.grow_up');

    return (
        <div className={cn(classes.feedBlock, { [classes.feedDisabled]: formDisabled })} hidden={isHidden}>
            <div className={classes.title}>
                <Trans i18nKey="duckling_page.buy_feed" />
            </div>

            <div className={classes.group}>
                <div className={classes.inputBlock}>
                    <div className={classes.inputLabel}>{tokenName}</div>

                    <input
                        className={classes.input}
                        ref={inputRef}
                        type="number"
                        placeholder="0.1"
                        step={1e-14}
                        value={omitZeros(paymentValue, 8)}
                        onChange={onInputChange}
                    />
                </div>
            </div>

            <Range
                ref={rangeRef}
                className="mt-3"
                min={0}
                step={1e-8}
                max={feedLimit}
                defaultValue={paymentValue}
                onChange={onRangeChange}
                maxLength={8}
            />

            <Button
                className={cn(classes.growButton, 'mt-3')}
                disabled={formDisabled || !paymentValue || isFeeding}
                onClick={feed}
            >
                {isFeeding ? <Spinner /> : buttonText}
            </Button>
        </div>
    );
};

export default Feeding;
