import { useQuery } from '@tanstack/react-query';
import { generatePath } from 'react-router';
import { Navigate } from 'react-router-dom';

import PageLoader from '$/components/common/PageLoader';
import { ROUTES } from '$/constants';
import geoIpService from '$/services/api/geo-ip';

const DuckHuntLandingRedirect = (): JSX.Element => {
    const { data: countryCode = '', isLoading } = useQuery({
        queryKey: ['user-country-code'],
        queryFn: async () => geoIpService.getUserCountryCode(),
        staleTime: Infinity,
    });

    if (isLoading) {
        return <PageLoader />;
    }

    if (['US', 'UK', 'ES', 'DE', 'JP', 'RU', 'PH', 'KR'].includes(countryCode)) {
        return <Navigate to={generatePath(ROUTES.HUNT_LANDING, { lang: countryCode.toLowerCase() })} />;
    }
    return <Navigate to={ROUTES.HUNT_LANDING_US} />;
};

export default DuckHuntLandingRedirect;
