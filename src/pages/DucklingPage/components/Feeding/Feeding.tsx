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
import { isFeedingAtom } from '../../state';
import classes from './Feeding.module.css';
import { omitZeros } from '$/utils/formatNumber';

interface Props {
    tokenName: string;
    feedLimit: number;
    isHidden: boolean;
    calculateNewLevel: (paymentValue: number) => string | number;
    onFeed: (paymentValue: number) => void;
}

const SCALE = 1e12;

const Feeding = ({ tokenName, feedLimit, calculateNewLevel, isHidden, onFeed }: Props): JSX.Element => {
    const { t } = useTranslation();
    const [intValue, setIntValue] = useState(0);
    const isFeeding = useRecoilValue(isFeedingAtom);
    const { data: balanceWithDecimals = 0 } = useSpiceBalance();
    const balance = balanceWithDecimals / DECIMALS.SPICE;

    const max = Math.min(feedLimit, balance);
    const maxInt = Math.floor(max * SCALE);
    const paymentValue = intValue / SCALE;

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = parseFloat(e.target.value);
        if (!val) return;
        const scaled = Math.floor(val * SCALE);
        setIntValue(Math.min(scaled, maxInt));
    };

    const handleRangeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setIntValue(parseInt(e.currentTarget.value, 10));
    };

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
                        type="number"
                        step="0.000000000001"
                        value={omitZeros(paymentValue, 8)}
                        onChange={handleInputChange}
                    />
                </div>
            </div>

            <Range
                className="mt-3 w-full"
                min={0}
                max={maxInt}
                step={1}
                value={intValue}
                onChange={handleRangeChange}
                color="blue"
            />

            <Button
                className={cn(classes.growButton, 'mt-3')}
                disabled={formDisabled || intValue === 0 || isFeeding}
                onClick={feed}
            >
                {isFeeding ? <Spinner /> : buttonText}
            </Button>
        </div>
    );
};

export default Feeding;
