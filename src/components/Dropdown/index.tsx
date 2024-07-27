import React, { FC, SyntheticEvent } from 'react';
import { useTranslation } from 'react-i18next';
import cn from 'classnames';
import { isArray } from 'highcharts';

import icoArrowDown from '$/assets/sprite/arrow-down.svg';
import { useToggleOpen } from '$/hooks/useToggleOpen';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import Icon from '$/components/common/Icon';

import st from './Dropdown.module.scss';

export interface IProps {
    withoutDisabled?: boolean;
    rightSide?: boolean;
    buttonContent?: string;
    className?: string;
    current: string;
    items: Array<{
        name: string;
        title: string;
    }>;
    hidden?: boolean | boolean[];
    currentClassName?: string;
    arrowClassName?: string;
    optionClassName?: string;
    optionsClassName?: string;
    onClick: (event: SyntheticEvent<HTMLButtonElement>) => void;
    onToggleOpen?: (isOpen: boolean) => void;
}

const Dropdown: FC<IProps> = ({
    rightSide,
    withoutDisabled,
    buttonContent,
    className,
    current,
    items,
    hidden,
    currentClassName,
    arrowClassName,
    optionClassName,
    optionsClassName,
    onClick,
    onToggleOpen,
}) => {
    const { t } = useTranslation();
    const { isOpen, ref, setOpen } = useToggleOpen(onToggleOpen);

    const { title = '' } = items.find(({ name }) => name === current) || {};

    const handleButtonClick = useEffectiveCallback(() => setOpen(!isOpen));

    const handleOptionClick = useEffectiveCallback((event) => {
        onClick(event);
        setOpen(false);
    });

    return (
        <div className={cn(st.dropdown, { [st.open]: isOpen }, className)} ref={ref}>
            <button type="button" className={cn(st.button, currentClassName)} onClick={handleButtonClick}>
                {t(title)}
                {buttonContent}
                <Icon size="small" item={icoArrowDown} className={cn(st.icoArrowDown, arrowClassName)} />
            </button>

            <div className={cn(st.options, { [st.rightSide]: rightSide }, optionsClassName)}>
                {items.map(({ title: option, name }, index) => {
                    if (hidden && isArray(hidden) && hidden[index]) {
                        return null;
                    }
                    return (
                        <button
                            type="button"
                            key={name}
                            disabled={!withoutDisabled && current === name}
                            className={cn(st.option, optionClassName)}
                            name={name}
                            value={t(option)}
                            onClick={handleOptionClick}
                        >
                            {t(option)}
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

export default Dropdown;
