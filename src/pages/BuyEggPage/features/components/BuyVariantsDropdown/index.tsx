import { SyntheticEvent } from 'react';
import cn from 'classnames';

import Dropdown from '$/components/Dropdown';

import st from './BuyVariantsDropdown.module.scss';

interface Props {
    className?: string;
    onClick: (e: SyntheticEvent<HTMLButtonElement>) => void;
    options: Array<{ name: string; title: string }>;
    current: string;
}

const BuyVariantsDropdown = ({ className, onClick, options, current }: Props): JSX.Element => (
    <Dropdown
        className={cn(st.dropdown, className)}
        currentClassName={st.current}
        optionClassName={st.option}
        current={current}
        items={options}
        onClick={onClick}
    />
);

export default BuyVariantsDropdown;
