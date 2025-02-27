import { Libraries, Loader } from '@googlemaps/js-api-loader';

import { isDevEnv } from '$shared/utils';

const mapLoader = async (libraries: Libraries = []): Promise<typeof google> => {
    if (!isDevEnv() && !import.meta.env.VITE_GMAPS_API_KEY) {
        throw new Error('GMAPS_API_KEY is not defined');
    }

    const loader = new Loader({
        apiKey: (import.meta.env.VITE_GMAPS_API_KEY ?? isDevEnv()) ? 'AIzaSyAYv4-dHUFqAU8RrAVKzYG6rZQQzGyebnM' : '',
        version: 'weekly',
        libraries,
    });

    return loader.load();
};

export default mapLoader;
