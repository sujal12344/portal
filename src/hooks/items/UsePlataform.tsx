import React, { FC, useCallback, useEffect, useMemo, useState } from 'react';
import { useQuery, UseQueryResult } from 'react-query';
import { useSelector } from 'react-redux';
import { useLocation } from 'react-router';

import { TURTLE_COLORS } from '$shared/constants';
import { AnimalType } from '$shared/types/animals';

import caninesFarmingService from '$/services/api/canines-farming/instance';
import felinesFarmingService from '$/services/api/felines-farming/instance';
import helperService from '$/services/api/helper/instance';
import pricesAndBalanceService from '$/services/api/prices-and-balance';
import { authAddressSelector } from '$/store/selectors';

import { useAnimalDetailsV2, useAnimalParams } from '../animals';

export const usePlataform = (animalType: AnimalType): UseQueryResult<Record<string, number>> => {
    const address = useSelector(authAddressSelector);
    const animalFarmingService = animalType === AnimalType.CANINES ? caninesFarmingService : felinesFarmingService;
    return useQuery(['plataform', address], async () => animalFarmingService.getEmptyFarmingItem(address), {
        staleTime: Infinity,
    });
};

export const usePlataformPrice = (price: number): UseQueryResult<eggint> => {
    const address = useSelector(authAddressSelector);
    return useQuery(
        ['plataform-price', address, price],
        async () => pricesAndBalanceService.getPerchPriceForUser(address, price),
        {
            staleTime: Infinity,
        },
    );
};

export type TUserPlataforms = {
    nftId: string;
    changeNftId: (value: string) => void;
    userHasPlataforms: boolean;
    changeUserHasPlataforms: (value: number) => void;
    plataformColor: string;
    changePlataformColor: (value: string) => void;
    plataformColorLetter: string;
    changePlataformColorLetter: (value: string) => void;
    farmPower: number;
    changeFarmPower: (value: number) => void;
};

type PerchProviderProps = {
    children: React.ReactNode | string;
};

const defaultState = {
    nftId: '',
    changeNftId: () => {},
    userHasPlataforms: false,
    changeUserHasPlataforms: () => {},
    plataformColor: '',
    changePlataformColor: () => {},
    numPlataform: -1,
    plataformColorLetter: '',
    changePlataformColorLetter: () => {},
    farmPower: 0,
    changeFarmPower: () => {},
};

const PlataformContext = React.createContext<TUserPlataforms>(defaultState);
const PlataformProvider: FC<PerchProviderProps> = (props) => {
    const animalType = useLocation().pathname.split('/')[1].toUpperCase() as AnimalType;
    const [nftId, setNftId] = useState(defaultState.nftId);
    const { data: animalDetails } = useAnimalDetailsV2(nftId, animalType);
    const { color = '' } = useAnimalParams(animalDetails, animalType) || {};
    const { data: perches } = usePlataform(animalType);
    const [userHasPlataforms, setUserHasPlataforms] = useState(defaultState.userHasPlataforms);
    const [plataformColor, setPlataformColor] = useState(defaultState.plataformColor);
    const [numPlataform, setNumPlataform] = useState(defaultState.numPlataform);
    const [plataformColorLetter, setPlataformColorLetter] = useState(defaultState.plataformColorLetter);
    const [farmPower, setFarmPower] = useState(defaultState.farmPower);
    const changeFarmPower = useCallback((value) => {
        setFarmPower(value);
    }, []);

    const changeUserHasPlataforms = useCallback((numPlataform: number) => {
        setUserHasPlataforms(numPlataform > 0);
    }, []);
    const changePlataformColor = useCallback(
        (duckDetails) => {
            const resultPlataform = duckDetails?.name?.endsWith('-JU')
                ? `#${TURTLE_COLORS[plataformColorLetter]}`
                : `#${TURTLE_COLORS[color]}`;
            setPlataformColor(resultPlataform);
        },
        [plataformColorLetter, color],
    );
    const checkPlataformColor = (letter) => {
        if (letter !== '') {
            return letter;
        }
        return '';
    };
    const changePlataformColorLetter = useCallback(
        (letter: string) => {
            const resultPlataformColorLetter = animalDetails?.name?.endsWith('-JU')
                ? checkPlataformColor(letter)
                : color;
            setPlataformColorLetter(resultPlataformColorLetter);
        },
        [animalDetails, color],
    );

    const changeNftId = useCallback(
        async (name: string) => {
            setNftId(name);
            if (!animalDetails?.name?.endsWith('-JU')) {
                changePlataformColorLetter(color);
                changePlataformColor(color);
            }
            if (animalDetails?.name !== undefined) {
                const farmPower = await helperService.getAnimalFarmPower(animalDetails?.name);
                changeFarmPower(farmPower);
            }
        },
        [animalDetails?.name, changePlataformColorLetter, color, changePlataformColor, changeFarmPower],
    );

    useEffect(() => {
        if (perches && Object.keys(perches).length > 0) {
            setNumPlataform(perches[plataformColorLetter]);
            changeUserHasPlataforms(numPlataform);
        }
    }, [changeUserHasPlataforms, numPlataform, perches, plataformColorLetter]);
    const contextValue = useMemo(
        () => ({
            nftId,
            changeNftId,
            userHasPlataforms,
            changeUserHasPlataforms,
            plataformColor,
            changePlataformColor,
            plataformColorLetter,
            changePlataformColorLetter,
            farmPower,
            changeFarmPower,
        }),
        [
            nftId,
            changeNftId,
            userHasPlataforms,
            changeUserHasPlataforms,
            plataformColor,
            changePlataformColor,
            plataformColorLetter,
            changePlataformColorLetter,
            farmPower,
            changeFarmPower,
        ],
    );

    return <PlataformContext.Provider value={contextValue}>{props.children}</PlataformContext.Provider>;
};
export { PlataformContext, PlataformProvider };
