import { useSelector } from 'react-redux';
import { useQuery, UseQueryResult } from 'react-query';
import React, { FC, useEffect, useState, useMemo, useCallback } from 'react';

import { TURTLE_COLORS } from '$shared/constants';

import { authAddressSelector } from '$/store/selectors';
import farmingTurtlesService from '$/services/api/turtles-farming';
import pricesAndBalanceService from '$/services/api/prices-and-balance';
import helperService from '$/services/api/helper/instance';

import { useTurtleDetails, useTurtleParams } from '../turtle';

export const useSand = (): UseQueryResult<Record<string, number>> => {
    const address = useSelector(authAddressSelector);
    return useQuery(['sand', address], () => farmingTurtlesService.getEmptySands(address), { staleTime: Infinity });
};

export const useSandPrice = (): UseQueryResult<eggint> => {
    const address = useSelector(authAddressSelector);
    return useQuery(['sand-price', address], () => pricesAndBalanceService.getBeachPriceForUser(address), {
        staleTime: Infinity,
    });
};

export type TUserSands = {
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
    const { data: turtleDetails } = useTurtleDetails(nftId);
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
        (name: string) => {
            setNftId(name);
            if (!turtleDetails?.name?.endsWith('-JU')) {
                changeSandColorLetter(color);
                changeSandColor(color);
            }
            if (turtleDetails?.name !== undefined) {
                const powerPromise = helperService.getTurtleFarmPower(turtleDetails?.name);
                powerPromise
                    .then((power) => {
                        changeFarmPower(power);
                    })
                    .catch((error) => {
                        console.error('Error Getting Farm Power', error);
                    });
            }
        },
        [changeFarmPower, changeSandColor, changeSandColorLetter, color, turtleDetails?.name],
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
export { SandProvider, SandContext };
