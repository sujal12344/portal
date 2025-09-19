import React, { FC, useCallback, useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import { useLocation } from 'react-router';

import { ANIMAL_PROPERTIES } from '$shared/constants';
import { AnimalType } from '$shared/types/animals';

import { useAnimalDetailsV2, useAnimalParams } from '../animals';
import helperService from '$/services/api/helper/instance';
import pricesAndBalanceService from '$/services/api/prices-and-balance';
import { authAddressSelector } from '$/store/selectors';
import farmingService from '$/services/api/farming';
import turtlesFarmingService from '$/services/api/turtles-farming';
import caninesFarmingService from '$/services/api/canines-farming/instance';
import felinesFarmingService from '$/services/api/felines-farming/instance';
import eaglesFarmingService from '$/services/api/eagles-farming/instance';
import mutantsFarmingService from '$/services/api/mutants-farming';

export const useStakingItem = (animalType: AnimalType) => {
    const address = useSelector(authAddressSelector);
    let animalFarmingService;

    switch (animalType) {
        case AnimalType.DUCKS:
            animalFarmingService = farmingService;
            break;
        case AnimalType.TURTLES:
            animalFarmingService = turtlesFarmingService;
            break;
        case AnimalType.CANINES:
            animalFarmingService = caninesFarmingService;
            break;
        case AnimalType.FELINES:
            animalFarmingService = felinesFarmingService;
            break;
        case AnimalType.EAGLES:
            animalFarmingService = eaglesFarmingService;
            break;
        case AnimalType.MUTANTS:
            animalFarmingService = mutantsFarmingService;
            break;
        default:
            throw new Error(`Unsupported animal type: ${animalType}`);
    }

    return useQuery({
        queryKey: ['StakingItem', address],
        queryFn: () => animalFarmingService.getEmptyFarmingItem(address),
        staleTime: Infinity,
    });
};

export const useStakingItemPrice = (price: number) => {
    const address = useSelector(authAddressSelector);
    return useQuery({
        queryKey: ['StakingItem-price', address, price],
        queryFn: async () => pricesAndBalanceService.getPerchPriceForUser(address, price),
        staleTime: Infinity,
    });
};

type TUserStakingItems = {
    nftId: string;
    changeNftId: (value: string) => void;
    userHasStakingItems: boolean;
    changeUserHasStakingItems: (value: number) => void;
    StakingItemColor: string;
    changeStakingItemColor: (value: string) => void;
    stakingItemColorLetter: string;
    changeStakingItemColorLetter: (value: string) => void;
    farmPower: number;
    changeFarmPower: (value: number) => void;
};

type PerchProviderProps = {
    children: React.ReactNode | string;
};

const defaultState = {
    nftId: '',
    changeNftId: () => {},
    userHasStakingItems: false,
    changeUserHasStakingItems: () => {},
    StakingItemColor: '',
    changeStakingItemColor: () => {},
    numStakingItem: -1,
    stakingItemColorLetter: '',
    changeStakingItemColorLetter: () => {},
    farmPower: 0,
    changeFarmPower: () => {},
};

const stakingItemContext = React.createContext<TUserStakingItems>(defaultState);
const StakingItemProvider: FC<PerchProviderProps> = (props) => {
    const animalType = useLocation().pathname.split('/')[1].toUpperCase() as AnimalType;
    const [nftId, setNftId] = useState(defaultState.nftId);
    const { data: animalDetails } = useAnimalDetailsV2(nftId, animalType);
    const { color = '' } = useAnimalParams(animalDetails, animalType) || {};
    const { data: perches } = useStakingItem(animalType);
    const [userHasStakingItems, setUserHasStakingItems] = useState(defaultState.userHasStakingItems);
    const [StakingItemColor, setStakingItemColor] = useState(defaultState.StakingItemColor);
    const [numStakingItem, setNumStakingItem] = useState(defaultState.numStakingItem);
    const [stakingItemColorLetter, setstakingItemColorLetter] = useState(defaultState.stakingItemColorLetter);
    const [farmPower, setFarmPower] = useState(defaultState.farmPower);
    const changeFarmPower = useCallback((value) => {
        setFarmPower(value);
    }, []);

    const changeUserHasStakingItems = useCallback((numStakingItem: number) => {
        setUserHasStakingItems(numStakingItem > 0);
    }, []);
    const changeStakingItemColor = useCallback(
        (animalDetails) => {
            const animalColors = ANIMAL_PROPERTIES[animalType].colors;
            const resultStakingItem = animalDetails?.name?.endsWith('-JU')
                ? `#${animalColors[stakingItemColorLetter]}`
                : `#${animalColors[color]}`;
            setStakingItemColor(resultStakingItem);
        },
        [stakingItemColorLetter, color, animalType],
    );
    const checkStakingItemColor = (letter) => {
        if (letter !== '') {
            return letter;
        }
        return '';
    };
    const changeStakingItemColorLetter = useCallback(
        (letter: string) => {
            const resultstakingItemColorLetter = animalDetails?.name?.endsWith('-JU')
                ? checkStakingItemColor(letter)
                : color;
            setstakingItemColorLetter(resultstakingItemColorLetter);
        },
        [animalDetails, color],
    );

    const changeNftId = useCallback(
        async (name: string) => {
            setNftId(name);
            if (!animalDetails?.name?.endsWith('-JU')) {
                changeStakingItemColorLetter(color);
                changeStakingItemColor(color);
            }
            if (animalDetails?.name !== undefined) {
                const farmPower = await helperService.getAnimalFarmPower(animalDetails?.name);
                changeFarmPower(farmPower);
            }
        },
        [animalDetails?.name, changeStakingItemColorLetter, color, changeStakingItemColor, changeFarmPower],
    );

    useEffect(() => {
        if (perches) {
            setNumStakingItem(perches[stakingItemColorLetter]);
            changeUserHasStakingItems(numStakingItem);
        }
    }, [changeUserHasStakingItems, numStakingItem, perches, stakingItemColorLetter]);
    const contextValue = useMemo(
        () => ({
            nftId,
            changeNftId,
            userHasStakingItems,
            changeUserHasStakingItems,
            StakingItemColor,
            changeStakingItemColor,
            stakingItemColorLetter,
            changeStakingItemColorLetter,
            farmPower,
            changeFarmPower,
        }),
        [
            nftId,
            changeNftId,
            userHasStakingItems,
            changeUserHasStakingItems,
            StakingItemColor,
            changeStakingItemColor,
            stakingItemColorLetter,
            changeStakingItemColorLetter,
            farmPower,
            changeFarmPower,
        ],
    );

    return <stakingItemContext.Provider value={contextValue}>{props.children}</stakingItemContext.Provider>;
};
export { stakingItemContext as StakingItemContext, StakingItemProvider };
