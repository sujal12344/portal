import { useSelector } from 'react-redux';
import { useQuery, UseQueryResult } from 'react-query';

import { DUCK_COLORS } from '$shared/constants';

import { useDuckDetails, useDuckParams } from '$/hooks/duck';
import { authAddressSelector } from '$/store/selectors';
import farmingService from '$/services/api/farming';
import pricesAndBalanceService from '$/services/api/prices-and-balance';

export const usePerches = (): UseQueryResult<Record<string, number>> => {
    const address = useSelector(authAddressSelector);
    return useQuery(['perches', address], () => farmingService.getEmptyPerches(address), { staleTime: Infinity });
};

export const usePerchPrice = (): UseQueryResult<eggint> => {
    const address = useSelector(authAddressSelector);
    return useQuery(['perch-price', address], () => pricesAndBalanceService.getPerchPriceForUser(address), {
        staleTime: Infinity,
    });
};

export type TUserPerches = {
    userHasPerches: boolean;
    perchColor: string;
    perchColorLetter: string;
};

export const useUserPerches = (nftId: string): TUserPerches => {
    const { data: duckDetails } = useDuckDetails(nftId);
    const { color = '' } = useDuckParams(duckDetails) || {};

    const { data: perches } = usePerches();

    return {
        userHasPerches: duckDetails?.name?.endsWith('-JU') || Boolean(perches?.[color]),
        perchColor: `#${DUCK_COLORS[color]}`,
        perchColorLetter: color,
    };
};
