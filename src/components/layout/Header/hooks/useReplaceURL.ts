import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useHistory, useLocation } from 'react-router-dom';

import { ROUTES } from '$/constants';
import { authSelector } from '$/store/selectors';
import getUrl from '$/utils/getUrl';

const useReplaceURL = (): void => {
    const history = useHistory();
    const { pathname } = useLocation();

    const { address } = useSelector(authSelector);

    useEffect(() => {
        if (pathname === '/portfolio') {
            history.replace(getUrl(ROUTES.NEW_FARM, { address, tab: 'all' }));
        }
    }, [address, history, pathname]);
};

export default useReplaceURL;
