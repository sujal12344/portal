import { ChangeEvent, ForwardedRef, forwardRef } from 'react';
import cn from 'classnames';

import st from './Range.module.scss';

interface Props {
    min?: number;
    max?: number;
    step?: number;
    defaultValue?: number;
    value?: number;
    className?: string;
    color?: 'blue' | 'yellow';
    onChange?: (e: ChangeEvent<HTMLInputElement>) => void;
    onBlur?: (e: ChangeEvent<HTMLInputElement>) => void;
    disabled?: boolean;
}

const Range = (props: Props, ref: ForwardedRef<HTMLInputElement>): JSX.Element => {
    const {
        min = 0,
        max = 100,
        step = 1,
        defaultValue = 30,
        value,
        className,
        color = 'blue',
        onChange,
        onBlur,
        disabled,
    } = props;

    const currentValue = value ?? defaultValue;

    const offset = `${((currentValue - min) / (max - min)) * 100}%`;

    return (
        <input
            className={cn(st[color], className)}
            ref={ref}
            type="range"
            min={min}
            max={max}
            step={step}
            value={value}
            style={{ backgroundSize: `${offset} 100%` }}
            {...(value === undefined && { defaultValue })}
            onInput={onChange}
            onChange={onBlur}
            disabled={disabled}
        />
    );
};

export default forwardRef<HTMLInputElement, Props>(Range);
