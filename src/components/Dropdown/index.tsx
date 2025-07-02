import cn from 'classnames';
import { isArray } from 'highcharts';
import { FC, SyntheticEvent } from 'react';
import { useTranslation } from 'react-i18next';

import icoArrowDown from '$/assets/sprite/arrow-down.svg';
import Icon from '$/components/common/Icon';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { useToggleOpen } from '$/hooks/useToggleOpen';

import st from './Dropdown.module.scss';

export interface IProps {
    withoutDisabled?: boolean;
    rightSide?: boolean;
    buttonContent?: string;
    className?: string;
    current: string;
    items: {
        name: string;
        title: string | { flag: JSX.Element; name: string };
    }[];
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
    const { t } = useTranslation(['MarketplaceRentalPage', 'MarketplacePage'], { nsMode: 'fallback' });
    const { isOpen, ref, setOpen } = useToggleOpen(onToggleOpen);

    const { title = '' } = items.find(({ name }) => name === current) || {};
    const withFlagTitle = typeof title === 'object' && title !== null && 'flag' in title && 'name' in title;

    const handleButtonClick = useEffectiveCallback(() => setOpen(!isOpen));

    const handleOptionClick = useEffectiveCallback((event) => {
        onClick(event);
        setOpen(false);
    });

    return (
        <div className={cn(st.dropdown, { [st.open]: isOpen }, className)} ref={ref}>
            <button type="button" className={cn(st.button, currentClassName)} onClick={handleButtonClick}>
                {withFlagTitle ? (
                    <FlagLabel flag={title.flag} name={title.name} />
                ) : typeof title === 'string' ? (
                    t(title)
                ) : null}
                {buttonContent}
                <Icon size="small" item={icoArrowDown} className={cn(st.icoArrowDown, arrowClassName)} />
            </button>

            <div className={cn(st.options, { [st.rightSide]: rightSide }, optionsClassName)}>
                {items.map(({ title: option, name }, index) => {
                    if (hidden && isArray(hidden) && hidden[index]) {
                        return null;
                    }
                    const withFlag =
                        typeof option === 'object' && option !== null && 'flag' in option && 'name' in option;
                    return (
                        <button
                            type="button"
                            key={name}
                            disabled={!withoutDisabled && current === name}
                            className={cn(st.option, optionClassName)}
                            name={name}
                            value={withFlag ? option.name : t(option)}
                            onClick={handleOptionClick}
                        >
                            {withFlag ? (
                                <FlagLabel flag={option.flag} name={option.name} />
                            ) : typeof option === 'string' ? (
                                t(option)
                            ) : null}
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

export default Dropdown;

function FlagLabel({ flag, name }: { flag: React.ReactNode; name: string }) {
    return (
        <span className={st.flagLabel}>
            {flag}
            <span>{name}</span>
        </span>
    );
}
