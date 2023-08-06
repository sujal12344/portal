import { useSelector } from 'react-redux';
import { useQuery, UseQueryResult } from 'react-query';
import React, { useEffect, useState, useMemo, useCallback } from 'react';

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
    nftId: string;
    changeNftId: (value: string) => void;
    userHasPerches: boolean;
    changeUserHasPerches: (value: number) => void;
    perchColor: string;
    changePerchColor: (value: string) => void;
    perchColorLetter: string;
    changePerchColorLetter: (value: string) => void;
};

type PerchProviderProps = {
    children: React.ReactNode | string;
};

const defaultState = {
    nftId: '',
    changeNftId: () => {},
    userHasPerches: false,
    changeUserHasPerches: () => {},
    perchColor: '',
    changePerchColor: () => {},
    numPerch: -1,
    perchColorLetter: '',
    changePerchColorLetter: () => {},
};

const PerchContext = React.createContext<TUserPerches>(defaultState);
const PerchProvider = (props: PerchProviderProps) => {
    const [nftId, setNftId] = useState(defaultState.nftId);
    const { data: duckDetails } = useDuckDetails(nftId);
    const { color = '' } = useDuckParams(duckDetails) || {};
    const { data: perches } = usePerches();
    const [userHasPerches, setUserHasPerches] = useState(defaultState.userHasPerches);
    const [perchColor, setPerchColor] = useState(defaultState.perchColor);
    const [numPerch, setNumPerch] = useState(defaultState.numPerch);
    const [perchColorLetter, setPerchColorLetter] = useState(defaultState.perchColorLetter);

    const changeUserHasPerches = useCallback((numPerch: number) => {
        setUserHasPerches(numPerch > 0);
    }, []);
    const changePerchColor = useCallback(
        (duckDetails) => {
            const resultPerch = duckDetails?.name?.endsWith('-JU')
                ? `#${DUCK_COLORS[perchColorLetter]}`
                : `#${DUCK_COLORS[color]}`;
            setPerchColor(resultPerch);
        },
        [perchColorLetter, color],
    );
    const checkPerchColor = (letter) => {
        if (letter !== '') {
            return letter;
        }
        return '';
    };
    const changePerchColorLetter = useCallback(
        (letter: string) => {
            const resultPerchColorLetter = duckDetails?.name?.endsWith('-JU') ? checkPerchColor(letter) : color;
            setPerchColorLetter(resultPerchColorLetter);
        },
        [duckDetails, color],
    );
    const changeNftId = useCallback(
        (name: string) => {
            setNftId(name);
            if (!duckDetails?.name?.endsWith('-JU')) {
                changePerchColorLetter(color);
            }
            console.log(perchColorLetter);
        },
        [changePerchColorLetter, color, duckDetails?.name, perchColorLetter],
    );
    useEffect(() => {
        if (perches && Object.keys(perches).length > 0) {
            const checkHighPerch = Object.keys(perches).reduce(
                (acc, key) => (perches[key] > perches[acc] ? key : acc),
                Object.keys(perches)[0],
            );

            // setCheckHighPerch(checkHighPerch);
            setNumPerch(perches[checkHighPerch]);
            console.log(numPerch);
            changeUserHasPerches(numPerch);
        }
    }, [changeUserHasPerches, numPerch, perches]);
    const contextValue = useMemo(
        () => ({
            nftId,
            changeNftId,
            userHasPerches,
            changeUserHasPerches,
            perchColor,
            changePerchColor,
            perchColorLetter,
            changePerchColorLetter,
        }),
        [
            nftId,
            changeNftId,
            userHasPerches,
            changeUserHasPerches,
            perchColor,
            changePerchColor,
            perchColorLetter,
            changePerchColorLetter,
        ],
    );
    console.log(userHasPerches);
    return <PerchContext.Provider value={contextValue}>{props.children}</PerchContext.Provider>;
};
export { PerchProvider, PerchContext };
