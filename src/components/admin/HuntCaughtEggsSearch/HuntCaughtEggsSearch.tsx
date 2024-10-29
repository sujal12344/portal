import { ChangeEvent } from 'react';

import Text from '$/components/common/Text';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { debounce } from '$/services/utils';

import st from './HuntCaughtEggsSearch.module.css';
import Search from './Search';

interface Props {
    onSearch: (searchField: string) => void;
    error?: string;
}

const HuntCaughtEggsSearch = (props: Props): JSX.Element => {
    const { onSearch, error } = props;

    const handleSearch = useEffectiveCallback(
        debounce((e: ChangeEvent<HTMLInputElement>) => {
            onSearch(e.target.value);
        }, 500),
    );

    return (
        <>
            <Search className={st.searchInput} onChange={handleSearch} />

            {error && (
                <Text className={st.error} color="red">
                    {error}
                </Text>
            )}
        </>
    );
};

export default HuntCaughtEggsSearch;
