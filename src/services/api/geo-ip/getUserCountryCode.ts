import fetchGeoIpParams from './fetchGeoIpParams';

const getUserCountryCode = async (): Promise<string> => {
    const { countryCode = 'US' } = await fetchGeoIpParams();

    return countryCode;
};

export default getUserCountryCode;
