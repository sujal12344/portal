import cn from 'classnames';
import { FC, SyntheticEvent, useState } from 'react';

import { default as Dropdown, IProps as DropdownProps } from '$/components/Dropdown';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import st from './Sorting.module.scss';

interface IProps {
    isASC: boolean;
    rightSide?: boolean;
    className?: string;
    dropdownClassName?: string;
    arrowClassName?: string;
    current: string;
    items: DropdownProps['items'];
    text?: string;
    onClick: (event: SyntheticEvent<HTMLButtonElement>) => void;
}

const Sorting: FC<IProps> = ({
    isASC,
    rightSide,
    className,
    dropdownClassName,
    arrowClassName,
    current,
    items,
    text = 'Sorted by',
    onClick,
}) => {
    const [isOpen, setOpen] = useState(false);

    const handleClick = useEffectiveCallback((newOpen) => setOpen(newOpen));

    return (
        <div className={cn(st.sorting, { [st.opened]: isOpen }, className)}>
            <span className={st.text}>{text}</span>

            <Dropdown
                withoutDisabled
                buttonContent={isASC ? '\xa0↑' : '\xa0↓'}
                className={cn(st.dropdown, dropdownClassName)}
                optionsClassName={st.options}
                currentClassName={st.current}
                arrowClassName={arrowClassName}
                rightSide={rightSide}
                current={current}
                items={items}
                onClick={onClick}
                onToggleOpen={handleClick}
            />
        </div>
    );
};

export default Sorting;
