import { useDispatch, useSelector } from 'react-redux';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { startLogout } from '$/store/actions/auth.actions';
import { authTypeSelector } from '$/store/selectors';

const useLogout = (): (() => void) => {
    const dispatch = useDispatch();
    const authType = useSelector(authTypeSelector);

    return useEffectiveCallback(() => dispatch(startLogout(authType)));
};

export default useLogout;
