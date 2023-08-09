import { useSelector } from 'react-redux';
import { useQuery, UseQueryResult } from 'react-query';
import React, { useEffect, useState, useMemo, useCallback } from 'react';

import { TURTLE_COLORS } from '$shared/constants';

import { authAddressSelector } from '$/store/selectors';
import farmingTurtlesService from '$/services/api/turtles-farming';
import pricesAndBalanceService from '$/services/api/prices-and-balance';

import { useTurtleDetails, useTurtleParams } from '../turtle';

export const useSand = (): UseQueryResult<Record<string, number>> => {
    const address = useSelector(authAddressSelector);
    return useQuery(['sand', address], () => farmingTurtlesService.getEmptySands(address), { staleTime: Infinity });
};

export const useSandPrice = (): UseQueryResult<eggint> => {
    const address = useSelector(authAddressSelector);
    return useQuery(['sand-price', address], () => pricesAndBalanceService.getPerchPriceForUser(address), {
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

const SandContext = React.createContext<TUserPerches>(defaultState);
const SandProvider = (props: PerchProviderProps) => {
    const [nftId, setNftId] = useState(defaultState.nftId);
    const { data: turtleDetails } = useTurtleDetails(nftId);
    const { color = '' } = useTurtleParams(turtleDetails) || {};
    const { data: perches } = useSand();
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
                ? `#${TURTLE_COLORS[perchColorLetter]}`
                : `#${TURTLE_COLORS[color]}`;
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
            const resultPerchColorLetter = turtleDetails?.name?.endsWith('-JU') ? checkPerchColor(letter) : color;
            setPerchColorLetter(resultPerchColorLetter);
        },
        [turtleDetails, color],
    );
    const changeNftId = useCallback(
        (name: string) => {
            setNftId(name);
            if (!turtleDetails?.name?.endsWith('-JU')) {
                changePerchColorLetter(color);
                changePerchColor(color);
            }
        },
        [changePerchColor, changePerchColorLetter, color, turtleDetails?.name],
    );
    useEffect(() => {
        if (perches && Object.keys(perches).length > 0) {
            const checkHighPerch = Object.keys(perches).reduce(
                (acc, key) => (perches[key] > perches[acc] ? key : acc),
                Object.keys(perches)[0],
            );
            setNumPerch(perches[checkHighPerch]);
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

    return <SandContext.Provider value={contextValue}>{props.children}</SandContext.Provider>;
};
export { SandProvider, SandContext };
