import React, { FC, useCallback, useEffect, useMemo, useState } from 'react';
import { useQuery, UseQueryResult } from 'react-query';
import { useSelector } from 'react-redux';

import { TURTLE_COLORS } from '$shared/constants';

import pricesAndBalanceService from '$/services/api/prices-and-balance';
import farmingTurtlesService from '$/services/api/turtles-farming';
import { authAddressSelector } from '$/store/selectors';

import { useTurtleDetailsV2, useTurtleParams } from '../turtle';

export const useSand = (): UseQueryResult<Record<string, number>> => {
    const address = useSelector(authAddressSelector);
    return useQuery(['sand', address], async () => farmingTurtlesService.getEmptySands(address), {
        staleTime: Infinity,
    });
};
// TODO: PRICE NEEDS TO BE READED FROM ORACLE
export const useSandPrice = (price = 2e8): UseQueryResult<eggint> => {
    const address = useSelector(authAddressSelector);
    return useQuery(['sand-price', address], async () => pricesAndBalanceService.getBeachPriceForUser(address, price), {
        staleTime: Infinity,
    });
};

type TUserSands = {
    nftId: string;
    changeNftId: (value: string) => void;
    userHasSands: boolean;
    changeUserHasSands: (value: number) => void;
    sandColor: string;
    changeSandColor: (value: string) => void;
    sandColorLetter: string;
    changeSandColorLetter: (value: string) => void;
    farmPower: number;
    changeFarmPower: (value: number) => void;
};

type PerchProviderProps = {
    children: React.ReactNode | string;
};

const defaultState = {
    nftId: '',
    changeNftId: () => {},
    userHasSands: false,
    changeUserHasSands: () => {},
    sandColor: '',
    changeSandColor: () => {},
    numSand: -1,
    sandColorLetter: '',
    changeSandColorLetter: () => {},
    farmPower: 0,
    changeFarmPower: () => {},
};

const SandContext = React.createContext<TUserSands>(defaultState);
const SandProvider: FC<PerchProviderProps> = (props) => {
    const [nftId, setNftId] = useState(defaultState.nftId);
    const { data: turtleDetails } = useTurtleDetailsV2(nftId);
    const { color = '' } = useTurtleParams(turtleDetails) || {};
    const { data: perches } = useSand();
    const [userHasSands, setUserHasSands] = useState(defaultState.userHasSands);
    const [sandColor, setSandColor] = useState(defaultState.sandColor);
    const [numSand, setNumSand] = useState(defaultState.numSand);
    const [sandColorLetter, setSandColorLetter] = useState(defaultState.sandColorLetter);
    const [farmPower, setFarmPower] = useState(defaultState.farmPower);
    const changeFarmPower = useCallback((value) => {
        setFarmPower(value);
    }, []);

    const changeUserHasSands = useCallback((numSand: number) => {
        setUserHasSands(numSand > 0);
    }, []);
    const changeSandColor = useCallback(
        (duckDetails) => {
            const resultSand = duckDetails?.name?.endsWith('-JU')
                ? `#${TURTLE_COLORS[sandColorLetter]}`
                : `#${TURTLE_COLORS[color]}`;
            setSandColor(resultSand);
        },
        [sandColorLetter, color],
    );
    const checkSandColor = (letter) => {
        if (letter !== '') {
            return letter;
        }
        return '';
    };
    const changeSandColorLetter = useCallback(
        (letter: string) => {
            const resultsandColorLetter = turtleDetails?.name?.endsWith('-JU') ? checkSandColor(letter) : color;
            setSandColorLetter(resultsandColorLetter);
        },
        [turtleDetails, color],
    );

    const changeNftId = useCallback(
        async (name: string) => {
            setNftId(name);
            if (!turtleDetails?.name?.endsWith('-JU')) {
                changeSandColorLetter(color);
                changeSandColor(color);
            }
            if (turtleDetails?.name !== undefined) {
                const farmPower = turtleDetails.basePower;
                changeFarmPower(farmPower);
            }
        },
        [changeFarmPower, changeSandColor, changeSandColorLetter, color, turtleDetails],
    );

    useEffect(() => {
        if (perches && Object.keys(perches).length > 0) {
            const checkHighPerch = Object.keys(perches).reduce((acc, key) => {
                if (key === sandColorLetter) {
                    return sandColorLetter;
                }
                return acc;
            });
            setNumSand(perches[checkHighPerch]);
            changeUserHasSands(numSand);
        }
    }, [changeUserHasSands, numSand, perches, sandColorLetter]);
    const contextValue = useMemo(
        () => ({
            nftId,
            changeNftId,
            userHasSands,
            changeUserHasSands,
            sandColor,
            changeSandColor,
            sandColorLetter,
            changeSandColorLetter,
            farmPower,
            changeFarmPower,
        }),
        [
            nftId,
            changeNftId,
            userHasSands,
            changeUserHasSands,
            sandColor,
            changeSandColor,
            sandColorLetter,
            changeSandColorLetter,
            farmPower,
            changeFarmPower,
        ],
    );

    return <SandContext.Provider value={contextValue}>{props.children}</SandContext.Provider>;
};
export { SandContext, SandProvider };
