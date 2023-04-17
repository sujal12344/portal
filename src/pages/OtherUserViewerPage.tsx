import React, { useEffect } from 'react';
import { generatePath } from 'react-router';
import { Redirect } from 'react-router-dom';
import { useDispatch } from 'react-redux';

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

    return <Redirect to={generatePath(ROUTES.FARM, { address })} />;
};

export default OtherUserViewerPage;
