import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { generatePath } from 'react-router';
import { Redirect } from 'react-router-dom';

import { ROUTES } from '$/constants';
import { useRouteParams } from '$/hooks/react-router';
import { changeUserAddress, changeUserPublicKey } from '$/store/actions/auth.actions';

const OtherUserViewerPage = (): JSX.Element => {
    const { address, publicKey } = useRouteParams(ROUTES.AS);
    const dispatch = useDispatch();

    useEffect(() => {
        dispatch(changeUserAddress(address));
    }, [dispatch, address]);

    useEffect(() => {
        if (publicKey) {
            dispatch(changeUserPublicKey(publicKey));
        }
    }, [dispatch, publicKey]);

    return <Redirect to={generatePath(ROUTES.NEW_FARM, { address, tab: 'all' })} />;
};

export default OtherUserViewerPage;
