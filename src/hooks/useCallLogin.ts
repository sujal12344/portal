import { generatePath } from 'react-router';
import { useNavigate, useLocation } from 'react-router-dom';

import { ROUTES } from '$/constants';

import useEffectiveCallback from './useEffectiveCallback';

const useCallLogin = (): (() => void) => {
    const navigate = useNavigate();
    const { pathname } = useLocation();

    return useEffectiveCallback(() => navigate(generatePath(ROUTES.LOGIN_WITH_RETURN, { returnUrl: pathname })));
};

export default useCallLogin;
