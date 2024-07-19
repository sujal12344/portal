import { useSelector } from 'react-redux';
import { useQuery, UseQueryResult } from 'react-query';
import React, { FC, useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router';

import { TURTLE_COLORS } from '$shared/constants';
import { AnimalType } from '$shared/types/animals';

import { authAddressSelector } from '$/store/selectors';
import pricesAndBalanceService from '$/services/api/prices-and-balance';
import helperService from '$/services/api/helper/instance';
import caninesFarmingService from '$/services/api/canines-farming/instance';
import felinesFarmingService from '$/services/api/felines-farming/instance';

import { useAnimalDetails, useAnimalParams } from '../animals';

export const useDocking = (animalType: AnimalType): UseQueryResult<Record<string, number>> => {
    const address = useSelector(authAddressSelector);
    const animalFarmingService = animalType === AnimalType.CANINES ? caninesFarmingService : felinesFarmingService;
    return useQuery(['docking', address], () => animalFarmingService.getEmptyFarmingItem(address), {
        staleTime: Infinity,
    });
};

export const useDockingPrice = (price: number): UseQueryResult<eggint> => {
    const address = useSelector(authAddressSelector);
    return useQuery(
        ['docking-price', address, price],
        () => pricesAndBalanceService.getPerchPriceForUser(address, price),
        {
            staleTime: Infinity,
        },
    );
};

export type TUserDockings = {
    nftId: string;
    changeNftId: (value: string) => void;
    userHasDockings: boolean;
    changeUserHasDockings: (value: number) => void;
    dockingColor: string;
    changeDockingColor: (value: string) => void;
    dockingColorLetter: string;
    changeDockingColorLetter: (value: string) => void;
    farmPower: number;
    changeFarmPower: (value: number) => void;
};

type PerchProviderProps = {
    children: React.ReactNode | string;
};

const defaultState = {
    nftId: '',
    changeNftId: () => {},
    userHasDockings: false,
    changeUserHasDockings: () => {},
    dockingColor: '',
    changeDockingColor: () => {},
    numDocking: -1,
    dockingColorLetter: '',
    changeDockingColorLetter: () => {},
    farmPower: 0,
    changeFarmPower: () => {},
};

const DockingContext = React.createContext<TUserDockings>(defaultState);
const DockingProvider: FC<PerchProviderProps> = (props) => {
    const animalType = useLocation().pathname.split('/')[1].toUpperCase() as AnimalType;
    const [nftId, setNftId] = useState(defaultState.nftId);
    const { data: animalDetails } = useAnimalDetails(nftId, animalType);
    const { color = '' } = useAnimalParams(animalDetails, animalType) || {};
    const { data: perches } = useDocking(animalType);
    const [userHasDockings, setUserHasDockings] = useState(defaultState.userHasDockings);
    const [dockingColor, setDockingColor] = useState(defaultState.dockingColor);
    const [numDocking, setNumDocking] = useState(defaultState.numDocking);
    const [dockingColorLetter, setDockingColorLetter] = useState(defaultState.dockingColorLetter);
    const [farmPower, setFarmPower] = useState(defaultState.farmPower);
    const changeFarmPower = useCallback((value) => {
        setFarmPower(value);
    }, []);

    const changeUserHasDockings = useCallback((numDocking: number) => {
        setUserHasDockings(numDocking > 0);
    }, []);
    const changeDockingColor = useCallback(
        (duckDetails) => {
            const resultDocking = duckDetails?.name?.endsWith('-JU')
                ? `#${TURTLE_COLORS[dockingColorLetter]}`
                : `#${TURTLE_COLORS[color]}`;
            setDockingColor(resultDocking);
        },
        [dockingColorLetter, color],
    );
    const checkDockingColor = (letter) => {
        if (letter !== '') {
            return letter;
        }
        return '';
    };
    const changeDockingColorLetter = useCallback(
        (letter: string) => {
            const resultDockingColorLetter = animalDetails?.name?.endsWith('-JU') ? checkDockingColor(letter) : color;
            setDockingColorLetter(resultDockingColorLetter);
        },
        [animalDetails, color],
    );

    const changeNftId = useCallback(
        async (name: string) => {
            setNftId(name);
            if (!animalDetails?.name?.endsWith('-JU')) {
                changeDockingColorLetter(color);
                changeDockingColor(color);
            }
            if (animalDetails?.name !== undefined) {
                const farmPower = await helperService.getAnimalFarmPower(animalDetails?.name);
                changeFarmPower(farmPower);
            }
        },
        [animalDetails?.name, changeDockingColorLetter, color, changeDockingColor, changeFarmPower],
    );

    useEffect(() => {
        if (perches) {
            setNumDocking(perches[dockingColorLetter]);
            changeUserHasDockings(numDocking);
        }
    }, [changeUserHasDockings, numDocking, perches, dockingColorLetter]);
    const contextValue = useMemo(
        () => ({
            nftId,
            changeNftId,
            userHasDockings,
            changeUserHasDockings,
            dockingColor,
            changeDockingColor,
            dockingColorLetter,
            changeDockingColorLetter,
            farmPower,
            changeFarmPower,
        }),
        [
            nftId,
            changeNftId,
            userHasDockings,
            changeUserHasDockings,
            dockingColor,
            changeDockingColor,
            dockingColorLetter,
            changeDockingColorLetter,
            farmPower,
            changeFarmPower,
        ],
    );

    return <DockingContext.Provider value={contextValue}>{props.children}</DockingContext.Provider>;
};
export { DockingProvider, DockingContext };
