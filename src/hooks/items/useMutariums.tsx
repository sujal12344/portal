import { UseQueryResult, useQuery } from 'react-query';
import { useSelector } from 'react-redux';
import React, { FC, useCallback, useEffect, useMemo, useState } from 'react';

import { MUTANT_COLORS } from '$shared/constants/mutants';

import { authAddressSelector } from '$/store/selectors';
import mutantsFarmingService from '$/services/api/mutants-farming';
import pricesAndBalanceService from '$/services/api/prices-and-balance';

import useOracleStaticValue from '../oracle/useOracleStaticValue';
import useMutantDetails from '../mutant/useMutantDetails';
import useMutantParams from '../mutant/useMutantParams';

export const useMutarium = (): UseQueryResult<Record<string, number>> => {
    const address = useSelector(authAddressSelector);
    return useQuery(
        ['mutarium', address],
        async () => {
            const res = await mutantsFarmingService.getEmptyMutariums(address);
            return res;
        },
        {
            staleTime: Infinity,
        },
    );
};

export const useMutariumPrice = (): UseQueryResult<number> => {
    const address = useSelector(authAddressSelector);
    const { data: mutariumPrice } = useOracleStaticValue('mutariumFee');

    return useQuery(
        ['mutarium-price', address],
        async () => {
            if (mutariumPrice === undefined) {
                throw new Error('mutariumPrice is undefined');
            }
            const price = await pricesAndBalanceService.getMutariumPriceForUser(address, mutariumPrice);
            return price;
        },
        {
            staleTime: Infinity,
            enabled: !!mutariumPrice,
        },
    );
};

export type TUserMutariums = {
    nftId: string;
    changeNftId: (value: string) => void;
    userHasMutariums: boolean;
    changeUserHasMutariums: (value: number) => void;
    mutariumColor: string;
    changeMutariumColor: (value: string) => void;
    mutariumColorLetter: string;
    changeMutariumColorLetter: (value: string) => void;
    farmPower: number;
    changeFarmPower: (value: number) => void;
};

type MutariumProviderProps = {
    children: React.ReactNode | string;
};

const defaultState = {
    nftId: '',
    changeNftId: () => {},
    userHasMutariums: false,
    changeUserHasMutariums: () => {},
    mutariumColor: '',
    changeMutariumColor: () => {},
    numMutarium: -1,
    mutariumColorLetter: '',
    changeMutariumColorLetter: () => {},
    farmPower: 0,
    changeFarmPower: () => {},
};

const MutariumContext = React.createContext<TUserMutariums>(defaultState);

const MutariumProvider: FC<MutariumProviderProps> = (props) => {
    const [nftId, setNftId] = useState(defaultState.nftId);
    const { data } = useMutantDetails(nftId);
    const { color = '' } = useMutantParams(data) || {};
    const { data: mutariums } = useMutarium();
    const [userHasMutariums, setUserHasMutariums] = useState(defaultState.userHasMutariums);
    const [mutariumColor, setMutariumColor] = useState(defaultState.mutariumColor);
    const [numMutarium, setNumMutarium] = useState(defaultState.numMutarium);
    const [mutariumColorLetter, setMutariumColorLetter] = useState(defaultState.mutariumColorLetter);
    const [farmPower, setFarmPower] = useState(defaultState.farmPower);
    const changeFarmPower = useCallback((value) => {
        setFarmPower(value);
    }, []);

    const changeUserHasMutariums = useCallback((numSand: number) => {
        setUserHasMutariums(numSand > 0);
    }, []);
    const changeMutariumColor = useCallback(
        (data) => {
            const resultMutarium = data?.description?.endsWith('-JU')
                ? `#${MUTANT_COLORS[mutariumColorLetter]}`
                : `#${MUTANT_COLORS[color]}`;
            setMutariumColor(resultMutarium);
        },
        [mutariumColorLetter, color],
    );
    const checkMutariumColor = (letter) => {
        if (letter !== '') {
            return letter;
        }
        return '';
    };
    const changeMutariumColorLetter = useCallback(
        (letter: string) => {
            const resultMutariumColorLetter = data?.assetDetails?.description.endsWith('-JU')
                ? checkMutariumColor(letter)
                : color;
            setMutariumColorLetter(resultMutariumColorLetter);
        },
        [color, data?.assetDetails?.description],
    );

    const changeNftId = useCallback(
        (name: string) => {
            setNftId(name);
            if (!data?.assetDetails?.description?.endsWith('-JU')) {
                changeMutariumColorLetter(color);
                changeMutariumColor(color);
            }
            if (data?.assetDetails?.description !== undefined) {
                const farmPower = mutantsFarmingService.addMutantsFarmPower(data?.assetDetails?.description);
                changeFarmPower(farmPower);
            }
        },
        [changeFarmPower, changeMutariumColor, changeMutariumColorLetter, color, data?.assetDetails?.description],
    );

    useEffect(() => {
        if (mutariums && Object.keys(mutariums).length > 0) {
            const checkHighMutarium = Object.keys(mutariums).reduce((acc, key) => {
                if (key === mutariumColorLetter) {
                    return mutariumColorLetter;
                }
                return acc;
            });
            setNumMutarium(mutariums[checkHighMutarium]);
            changeUserHasMutariums(numMutarium);
        }
    }, [changeUserHasMutariums, mutariumColorLetter, mutariums, numMutarium]);
    const contextValue = useMemo(
        () => ({
            nftId,
            changeNftId,
            userHasMutariums,
            changeUserHasMutariums,
            mutariumColor,
            changeMutariumColor,
            mutariumColorLetter,
            changeMutariumColorLetter,
            farmPower,
            changeFarmPower,
        }),
        [
            nftId,
            changeNftId,
            userHasMutariums,
            changeUserHasMutariums,
            mutariumColor,
            changeMutariumColor,
            mutariumColorLetter,
            changeMutariumColorLetter,
            farmPower,
            changeFarmPower,
        ],
    );

    return <MutariumContext.Provider value={contextValue}>{props.children}</MutariumContext.Provider>;
};
export { MutariumProvider, MutariumContext };
