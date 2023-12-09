import { useRecoilValue } from 'recoil';

import { HuntEgg } from '$shared/types';

import { calculateDistance } from '$/browser/geolocation';
import { activeBoosterSelectedAtom } from '$/pages/DuckHuntMapPage/state';
import { BoosterType } from '$/types/hunt';

import useCurrentGeolocation from '../useCurrentGeolocation';

const useIsEggFrozen = (egg: HuntEgg): boolean => {
    const {
        location: [longitude, latitude],
        isFreeze,
    } = egg;

    const activateBooster = useRecoilValue(activeBoosterSelectedAtom);
    const { coords } = useCurrentGeolocation();

    const distance = calculateDistance(
        {
            lng: coords.longitude,
            lat: coords.latitude,
        },
        {
            lng: longitude,
            lat: latitude,
        },
    );

    return (activateBooster === BoosterType.Snowball && distance <= 5000) || isFreeze;
};

export default useIsEggFrozen;
