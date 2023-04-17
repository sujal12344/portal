import { useDispatch, useSelector } from 'react-redux';

import { startLogout } from '$/store/actions/auth.actions';
import { authTypeSelector } from '$/store/selectors';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';

const useLogout = (): (() => void) => {
    const dispatch = useDispatch();
    const authType = useSelector(authTypeSelector);

    return useEffectiveCallback(() => dispatch(startLogout(authType)));
};

export default useLogout;
