import cn from 'classnames';
import { ChangeEvent, useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';

import st from './Search.module.scss';

interface Props {
    className?: string;
    onChange: (e: ChangeEvent<HTMLInputElement>) => void;
}

const Search = ({ className, onChange }: Props): JSX.Element => {
    const [value, setValue] = useState('');
    const { t } = useTranslation('AdminPages');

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
            placeholder={t('hunt_caught_eggs_search.placeholder')}
        />
    );
};

export default Search;
