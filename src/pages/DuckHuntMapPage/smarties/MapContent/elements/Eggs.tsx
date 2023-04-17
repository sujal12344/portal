import React from 'react';

import useWebSocketHuntService from '$/hooks/useWebSocketHuntService';

import ActiveEgg from './ActiveEgg';

const Eggs = (): JSX.Element => {
    const { eggs } = useWebSocketHuntService();

    return (
        <>
            {eggs.map((egg) => {
                if (egg.own) {
                    return <ActiveEgg key={egg.id} egg={egg} />;
                }

                return <ActiveEgg key={egg.id} egg={egg} />;
            })}
        </>
    );
};

export default Eggs;
