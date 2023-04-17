import { FC, SyntheticEvent } from 'react';
import cn from 'classnames';

import st from './Switcher.module.scss';

interface IProps {
    checked: boolean;
    disabled?: boolean;
    className?: string;
    name?: string;
    onChange: (event: SyntheticEvent<HTMLInputElement>) => void;
}

const Switcher: FC<IProps> = ({ checked = false, disabled, className, children, name, onChange }) => (
    <label className={cn(st.switcher, className)}>
        <input
            checked={checked}
            disabled={disabled}
            className={st.input}
            name={name}
            type="checkbox"
            onChange={onChange}
        />

        <span className={st.control} />
        <span className={st.label}>{children}</span>
    </label>
);

export default Switcher;
