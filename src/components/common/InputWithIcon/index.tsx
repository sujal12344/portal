import React, { forwardRef, ReactNode, SyntheticEvent, useEffect, useRef } from 'react';
import cn from 'classnames';

import st from './InputWithIcon.module.scss';

interface Props {
    iconSrc: string;
    min?: number;
    max?: number;
    step?: number;
    defaultValue?: number;
    value?: number;
    onChange?: (e: SyntheticEvent<HTMLInputElement>) => void;
    className?: string;
    iconClassName?: string;
    endElement?: ReactNode;
    symbolWidth?: number;
}

export const getComputedWidth = (coefficient: number, symbolWidth = 15): string => `${coefficient * symbolWidth}px`;

const InputWithIcon = forwardRef<HTMLInputElement, Props>((props, ref) => {
    const {
        min = 0,
        max = 100,
        step = 1,
        defaultValue = 0,
        value,
        onChange,
        className,
        iconSrc,
        iconClassName,
        endElement,
        symbolWidth = 15,
    } = props;

    const inputRef = useRef<HTMLInputElement>(null);
    const inputContainerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (inputRef.current) {
            inputRef.current.style.width = getComputedWidth(inputRef.current.value.length, symbolWidth);
        }
    }, [symbolWidth]);

    const onInputContainerClick = () => {
        inputRef.current?.focus();
    };

    const onInputChange = (e: SyntheticEvent<HTMLInputElement>) => {
        // eslint-disable-next-line no-param-reassign
        e.currentTarget.style.width = getComputedWidth(e.currentTarget.value.length);

        onChange?.(e);
    };

    const mergeRefs = (...refs) => {
        const filteredRefs = refs.filter(Boolean);
        if (!filteredRefs.length) return null;
        if (filteredRefs.length === 0) return filteredRefs[0];
        return (inst) => {
            for (const ref of filteredRefs) {
                if (typeof ref === 'function') {
                    ref(inst);
                } else if (ref) {
                    ref.current = inst;
                }
            }
        };
    };

    return (
        <div
            role="textbox"
            tabIndex={-1}
            ref={inputContainerRef}
            className={cn(st.inputContainer, className)}
            onClick={onInputContainerClick}
            onKeyPress={onInputContainerClick}
        >
            <input
                className={st.input}
                ref={mergeRefs(inputRef, ref)}
                type="number"
                min={min}
                max={max}
                step={step}
                value={value}
                defaultValue={defaultValue}
                onInput={onInputChange}
            />

            <img className={cn(st.icon, iconClassName)} src={iconSrc} alt="" />

            {endElement}
        </div>
    );
});

InputWithIcon.displayName = 'InputWithIcon';
export default InputWithIcon;
