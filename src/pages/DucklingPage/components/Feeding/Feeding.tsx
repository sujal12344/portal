import cn from 'classnames';
import { useTranslation } from 'react-i18next';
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
import { useState } from 'react';

interface Props {
    tokenName: string;
    feedLimit: number;
    isHidden: boolean;
    calculateNewLevel: (paymentValue: number) => string | number;
    onFeed: (paymentValue: number) => void;
    onFeedUsed?: () => Promise<void>;
}

const SCALE = 1e12;

const Feeding = ({ tokenName, feedLimit, calculateNewLevel, isHidden, onFeed, onFeedUsed }: Props): JSX.Element => {
    const { t } = useTranslation('DucklingPage');
    const isFeeding = useRecoilValue(isFeedingAtom);
    const { data: balanceWithDecimals = 0 } = useSpiceBalance();
    const balance = balanceWithDecimals / DECIMALS.SPICE;

    const maxWithoutDecimals = Math.min(feedLimit, balance);
    const maxWithDecimals = maxWithoutDecimals * SCALE;

    const [desiredFeedValue, setDesiredFeedValue] = useState<number>(maxWithDecimals);

    const feed = useEffectiveCallback(async () => {
        onFeed(desiredFeedValue / SCALE);
        await onFeedUsed?.();
    });

    const formDisabled = feedLimit === 0;
    const buttonText = maxWithoutDecimals
        ? `${t('grow_up_to')} ${calculateNewLevel(desiredFeedValue / SCALE)}`
        : t('grow_up');

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = parseFloat(e.target.value);
        if (!val) return;
        const scaled = Math.floor(val * SCALE);
        setDesiredFeedValue(Math.min(scaled, maxWithDecimals));
    };

    const handleRangeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setDesiredFeedValue(parseInt(e.currentTarget.value, 10) * SCALE);
    };

    return (
        <div className={cn(classes.feedBlock, { [classes.feedDisabled]: formDisabled })} hidden={isHidden}>
            <div className={classes.title}>{t('buy_feed')}</div>

            <div className={classes.group}>
                <div className={classes.inputBlock}>
                    <div className={classes.inputLabel}>{tokenName}</div>

                    <input
                        className={classes.input}
                        type="number"
                        step="0.000000000001"
                        value={omitZeros(desiredFeedValue / SCALE, 8)}
                        onChange={handleInputChange}
                    />
                </div>
            </div>

            <Range
                className="mt-3 w-full"
                min={0}
                max={maxWithoutDecimals}
                step={1}
                value={desiredFeedValue / SCALE}
                onChange={handleRangeChange}
                color="blue"
            />

            <Button
                className={cn(classes.growButton, 'mt-3')}
                disabled={formDisabled || desiredFeedValue === 0 || isFeeding}
                onClick={feed}
            >
                {isFeeding ? <Spinner /> : buttonText}
            </Button>
        </div>
    );
};

export default Feeding;
