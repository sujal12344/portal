import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { generatePath } from 'react-router';
import { Navigate } from 'react-router-dom';

import { ROUTES } from '$/constants';
import { useRouteParams } from '$/hooks/react-router';
import { changeUserAddress, changeUserPublicKey } from '$/store/actions/auth.actions';

const OtherUserViewerPage = (): JSX.Element => {
    const { address, publicKey } = useRouteParams();
    const dispatch = useDispatch();

    useEffect(() => {
        dispatch(changeUserAddress(address));
    }, [dispatch, address]);

    useEffect(() => {
        if (publicKey) {
            dispatch(changeUserPublicKey(publicKey));
        }
    }, [dispatch, publicKey]);

    return <Navigate to={generatePath(ROUTES.NEW_FARM, { address, tab: 'all', page: null })} />;
};

export default OtherUserViewerPage;
