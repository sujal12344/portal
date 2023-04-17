import React from 'react';

import useWebSocketHuntService from '$/hooks/useWebSocketHuntService';

import Duck from './Duck';

const Ducks = (): JSX.Element => {
    const { ducks } = useWebSocketHuntService();

    return (
        <>
            {ducks.map((duck) => (
                <Duck key={duck.assetId} duck={duck} />
            ))}
        </>
    );
};

export default Ducks;
