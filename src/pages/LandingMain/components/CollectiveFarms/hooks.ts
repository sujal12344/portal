import { CommonCollectiveFarms } from '$shared/services/prices-and-balance/types';

import { useCommonCollectiveFarms } from '$/hooks/farms';

type TUseData = {
    farms: CommonCollectiveFarms[];
    minAPY: number;
    maxAPY: number;
};

const useData = (): TUseData => {
    const { farms } = useCommonCollectiveFarms();

    let minAPY = Infinity;
    let maxAPY = 0;

    farms.forEach(({ farmApy }) => {
        if (farmApy) {
            minAPY = Math.round(Math.min(minAPY, farmApy));
            maxAPY = Math.round(Math.max(maxAPY, farmApy));
        }
    });

    return {
        farms,
        minAPY: Number.isFinite(minAPY) ? minAPY : 0,
        maxAPY,
    };
};

export default useData;
