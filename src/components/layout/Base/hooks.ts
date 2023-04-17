import { useLocation } from 'react-router';

import FULLSCREEN_LOCATIONS from './config';

const useBaseData = (): boolean => {
    const { pathname } = useLocation();

    return FULLSCREEN_LOCATIONS.some((location) => pathname.includes(location));
};

export default useBaseData;
