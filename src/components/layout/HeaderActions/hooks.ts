import { FormEventHandler, SyntheticEvent, useState } from 'react';
import { useHistory } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Return } from 'react-cool-onclickoutside';

import { isAddress } from '$shared/domain/guards';

import { useToggleOpen } from '$/hooks/useToggleOpen';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import getUrl from '$/utils/getUrl';
import ROUTES from '$/constants/routes';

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
            history.push(getUrl(ROUTES.FARM, { address: search }));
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
