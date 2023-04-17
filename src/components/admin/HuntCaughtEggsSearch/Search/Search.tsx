import { ChangeEvent, useState, useCallback } from 'react';
import cn from 'classnames';

import st from './Search.module.scss';

interface Props {
    className?: string;
    onChange: (e: ChangeEvent<HTMLInputElement>) => void;
}

const Search = ({ className, onChange }: Props): JSX.Element => {
    const [value, setValue] = useState('');

    const handleChange = useCallback(
        (e) => {
            setValue(e.target.value);
            onChange(e);
        },
        [onChange],
    );

    return (
        <input
            className={cn(st.input, className)}
            value={value}
            onChange={handleChange}
            type="search"
            placeholder="Account address or Device ID"
        />
    );
};

export default Search;
