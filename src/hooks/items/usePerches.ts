import { useSelector } from 'react-redux';
import { useQuery, UseQueryResult } from 'react-query';
import { useEffect, useState } from 'react';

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
    const [checkHighPerch, setCheckHighPerch] = useState('');
    const [numPerch, setNumPerch] = useState(-1);
    //const [selectedPerch, setSelectedPerch] = useState('');
    useEffect(() => {
        if (perches && Object.keys(perches).length > 0) {
            const checkHighPerch = Object.keys(perches).reduce(
                (acc, key) => (perches[key] > perches[acc] ? key : acc),
                Object.keys(perches)[0],
            );

            setCheckHighPerch(checkHighPerch);
            setNumPerch(perches[checkHighPerch]);
        }
    }, [numPerch, perches]);
    /*
    const checkSelectedPerch = (selected: string) => {
        if (selected !== 'undefined' && selected !== 'U') {
            return selected;
        }
        return checkHighPerch;
    }; */
    //setSelectedPerch(checkSelectedPerch(selected));
    return {
        userHasPerches: numPerch > 0,
        perchColor: duckDetails?.name?.endsWith('-JU') ? `#${DUCK_COLORS[checkHighPerch]}` : `#${DUCK_COLORS[color]}`,
        perchColorLetter: duckDetails?.name?.endsWith('-JU') ? checkHighPerch : color,
    };
};
