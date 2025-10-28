import React, { FC, useCallback, useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSelector } from 'react-redux';

import { DUCK_COLORS } from '$shared/constants';

import { useDuckParams } from '$/hooks/duck';
import veggFarmingService from '$/services/api/vegg-farming';
import pricesAndBalanceService from '$/services/api/prices-and-balance';
import { authAddressSelector } from '$/store/selectors';

import useOracleStaticValue from '../oracle/useOracleStaticValue';
import useDuckDetailsV2 from '../duck/useDuckDetailsV2';

interface VPerchPriceData {
    price: number;
    vPerchPriceForUser: number;
    saved: number;
}

export const useVPerches = () => {
    const address = useSelector(authAddressSelector);
    return useQuery({
        queryKey: ['vperches', address],
        queryFn: async () => veggFarmingService.getEmptyPerches(address),
        staleTime: Infinity,
    });
};

export const useVPerchPrice = () => {
    const address = useSelector(authAddressSelector);
    const { data: price } = useOracleStaticValue('veggPerchFee');
    const [vPerchPriceData, setVPerchPriceData] = useState<VPerchPriceData | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            if (typeof price !== 'undefined') {
                const vPerchPriceForUser = await pricesAndBalanceService.getVPerchPriceForUser(address, price);
                const saved = Math.abs(vPerchPriceForUser - price);
                setVPerchPriceData({ price, vPerchPriceForUser, saved });
            }
        };

        fetchData();
    }, [address, price]);

    const queryResult = useQuery({
        queryKey: ['vperch-price', address],
        queryFn: async () => vPerchPriceData,
        enabled: vPerchPriceData !== null,
    });

    return queryResult;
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

const VPerchContext = React.createContext<TUserPerches>(defaultState);
const VPerchProvider: FC<PerchProviderProps> = (props) => {
    const [nftId, setNftId] = useState(defaultState.nftId);
    const { data: duckDetails } = useDuckDetailsV2(nftId);
    const { color = '' } = useDuckParams(duckDetails) || {};
    const { data: perches } = useVPerches();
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
                changePerchColor(color);
            }
        },
        [changePerchColor, changePerchColorLetter, color, duckDetails?.name],
    );
    useEffect(() => {
        if (perches && Object.keys(perches).length > 0) {
            const checkHighPerch = Object.keys(perches).reduce((acc, key) => {
                if (key === perchColorLetter) {
                    return perchColorLetter;
                }
                return acc;
            });
            setNumPerch(perches[checkHighPerch]);
            changeUserHasPerches(numPerch);
        }
    }, [changeUserHasPerches, numPerch, perchColorLetter, perches]);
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

    return <VPerchContext.Provider value={contextValue}>{props.children}</VPerchContext.Provider>;
};
export { VPerchContext, VPerchProvider };
