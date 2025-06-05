import useAuth from '$/hooks/useAuth';
import useWebSocketHuntService from '$/hooks/useWebSocketHuntService';
import useUserLastLocation from '$/pages/DuckHuntMapPage/hooks/useUserLastLocation';
import { useRecoilValue } from 'recoil';

import ActiveEgg from './ActiveEgg';
import { goldenEggsToShownAtom, purpleEggsToShownAtom } from '$/pages/DuckHuntMapPage/state';
import { HuntEgg } from '$shared/types';

const Eggs = (): JSX.Element => {
    const { userAddress } = useAuth();
    const { eggs } = useWebSocketHuntService();
    const { data: userLocation } = useUserLastLocation(userAddress);
    const gEggsValue = useRecoilValue(goldenEggsToShownAtom);
    const pEggsValue = useRecoilValue(purpleEggsToShownAtom);

    function uniqueByLocation(eggs: HuntEgg[]) {
        const seen = new Map<string, (typeof eggs)[0]>();
        for (const egg of eggs) {
            const key = JSON.stringify(egg.location); // transforma [lng, lat] em string
            if (!seen.has(key)) {
                seen.set(key, egg);
            }
        }
        return Array.from(seen.values());
    }

    function approxDistance([lng1, lat1]: number[], [lng2, lat2]: number[]): number {
        const dx = lng2 - lng1;
        const dy = lat2 - lat1;
        return Math.sqrt(dx * dx + dy * dy);
    }
    const ownEggs = eggs.filter((egg) => egg.own);
    const othersEggs = eggs.filter((egg) => egg.own === false);
    const uniqueOwnEggs = uniqueByLocation(ownEggs);
    const uniqueOthersEggs = uniqueByLocation(othersEggs);

    const userCoords = userLocation?.location?.coordinates;

    const ownEggsSorted = [...uniqueOwnEggs].sort((a, b) => {
        if (!userCoords) return 1;
        const distA = approxDistance(a.location, userCoords);
        const distB = approxDistance(b.location, userCoords);
        return distA - distB;
    });

    const othersEggsSorted = [...uniqueOthersEggs].sort((a, b) => {
        if (!userCoords) return 1;
        const distA = approxDistance(a.location, userCoords);
        const distB = approxDistance(b.location, userCoords);
        return distA - distB;
    });

    console.log(ownEggs.length, uniqueOwnEggs.length);

    return (
        <>
            {ownEggsSorted.slice(0, gEggsValue).map((egg) => (
                <ActiveEgg key={egg.id} egg={egg} />
            ))}

            {othersEggsSorted.slice(0, pEggsValue).map((egg) => (
                <ActiveEgg key={egg.id} egg={egg} />
            ))}
        </>
    );
};

export default Eggs;
