import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';

import { ROUTES } from '$/constants';
import { authSelector } from '$/store/selectors';
import getUrl from '$/utils/getUrl';

const useReplaceURL = (): void => {
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const { address } = useSelector(authSelector);

    useEffect(() => {
        if (pathname === '/portfolio') {
            navigate(getUrl(ROUTES.NEW_FARM, { address, tab: 'all' }), { replace: true });
        }
    }, [address, navigate, pathname]);
};

export default useReplaceURL;
