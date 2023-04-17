import { useEffect } from 'react';
import { useHistory, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';

import getUrl from '$/utils/getUrl';
import { ROUTES } from '$/constants';
import { authSelector } from '$/store/selectors';

const useReplaceURL = (): void => {
    const history = useHistory();
    const { pathname } = useLocation();

    const { address } = useSelector(authSelector);

    useEffect(() => {
        if (pathname === '/portfolio') {
            history.replace(getUrl(ROUTES.FARM, { address }));
        }
    }, [address, history, pathname]);
};

export default useReplaceURL;
