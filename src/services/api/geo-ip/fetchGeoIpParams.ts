import withCache from '$shared/utils/withCache';

interface GeoIpResponse {
    status?: string;
    country?: string;
    countryCode?: string;
    region?: string;
    regionName?: string;
    city?: string;
    zip?: string;
    lat?: number;
    lon?: number;
    timezone?: string;
    isp?: string;
    org?: string;
    as?: string;
    query?: string;
}

const TEN_MINUTES = 10 * 60 * 1000;

const fetchGeoIpParams = withCache(async (): Promise<GeoIpResponse> => {
    try {
        const response = await fetch('http://ip-api.com/json');

        return response.json();
    } catch (e) {
        return {};
    }
}, TEN_MINUTES);

export default fetchGeoIpParams;
