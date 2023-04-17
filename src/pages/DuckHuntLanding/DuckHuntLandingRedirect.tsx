import React from 'react';
import { useQuery } from 'react-query';
import { Redirect } from 'react-router-dom';
import { generatePath } from 'react-router';

import { ROUTES } from '$/constants';
import geoIpService from '$/services/api/geo-ip';
import PageLoader from '$/components/common/PageLoader';

const DuckHuntLandingRedirect = (): JSX.Element => {
    const { data: countryCode = '', isLoading } = useQuery(
        'user-country-code',
        () => geoIpService.getUserCountryCode(),
        { staleTime: Infinity },
    );

    if (isLoading) {
        return <PageLoader />;
    }

    if (['US', 'UK', 'ES', 'DE', 'JP', 'RU', 'PH', 'KR'].includes(countryCode)) {
        return <Redirect to={generatePath(ROUTES.HUNT_LANDING, { lang: countryCode.toLowerCase() })} />;
    }
    return <Redirect to={ROUTES.HUNT_LANDING_US} />;
};

export default DuckHuntLandingRedirect;
