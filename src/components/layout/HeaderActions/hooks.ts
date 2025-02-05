import { FormEventHandler, SyntheticEvent, useState } from 'react';
import { Return } from 'react-cool-onclickoutside';
import { useHistory } from 'react-router-dom';
import { toast } from 'react-toastify';

import { isAddress } from '$shared/domain/guards';

import ROUTES from '$/constants/routes';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { useToggleOpen } from '$/hooks/useToggleOpen';
import getUrl from '$/utils/getUrl';

type TUseSearch = {
    isShowSearch: boolean;
    search: string;
    searchRef: Return;
    handleToggleSearch: () => void;
    handleChangeSearch: (event: SyntheticEvent<HTMLInputElement>) => void;
    handleSearchSubmit: FormEventHandler<HTMLFormElement>;
};

const useSearch = (): TUseSearch => {
    const history = useHistory();

    const [search, setSearch] = useState('');

    const { isOpen: isShowSearch, ref: searchRef, setOpen } = useToggleOpen();

    const handleSearchSubmit = useEffectiveCallback((event) => {
        if (isAddress(search)) {
            setOpen(false);
            history.push(getUrl(ROUTES.NEW_FARM, { address: search, tab: 'all' }));
        } else {
            toast('Please paste a valid user address, which starts with 3P...', {
                type: 'error',
                position: 'top-right',
            });
        }

        event.preventDefault();
    });

    const handleToggleSearch = useEffectiveCallback(() => setOpen((old) => !old));

    const handleChangeSearch = useEffectiveCallback(({ target: { value } }) => setSearch(value));

    return {
        isShowSearch,
        search,
        searchRef,
        handleToggleSearch,
        handleChangeSearch,
        handleSearchSubmit,
    };
};

export default useSearch;
