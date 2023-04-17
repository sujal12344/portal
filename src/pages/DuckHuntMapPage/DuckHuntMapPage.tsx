import React from 'react';

import GeolocationProvider from '$/providers/GeolocationProvider';
import HuntServiceProvider from '$/providers/HuntServiceProvider';

import DuckHuntMapContent from './DuckHuntMapContent';

const DuckHuntMapPage = (): JSX.Element => (
    <GeolocationProvider>
        <HuntServiceProvider>
            <DuckHuntMapContent />
        </HuntServiceProvider>
    </GeolocationProvider>
);

export default DuckHuntMapPage;
