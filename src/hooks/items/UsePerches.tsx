import React, { FC, useCallback, useEffect, useMemo, useState } from 'react';
import { useQuery, UseQueryResult } from 'react-query';
import { useSelector } from 'react-redux';

import { DUCK_COLORS } from '$shared/constants';

import { useDuckParams } from '$/hooks/duck';
import farmingService from '$/services/api/farming';
import pricesAndBalanceService from '$/services/api/prices-and-balance';
import { authAddressSelector } from '$/store/selectors';

import useOracleStaticValue from '../oracle/useOracleStaticValue';
import useDuckDetailsV2 from '../duck/useDuckDetailsV2';

interface PerchPriceData {
    price: number;
    perchPriceForUser: number;
    saved: number;
}
export const usePerches = (): UseQueryResult<Record<string, number>> => {
    const address = useSelector(authAddressSelector);
    return useQuery(['perches', address], async () => farmingService.getEmptyPerches(address), { staleTime: Infinity });
};

export const usePerchPrice = (): UseQueryResult<PerchPriceData | null> => {
    const address = useSelector(authAddressSelector);
    const { data: price } = useOracleStaticValue('perchFee');
    const [perchPriceData, setPerchPriceData] = useState<PerchPriceData | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            if (typeof price !== 'undefined') {
                const perchPriceForUser = await pricesAndBalanceService.getPerchPriceForUser(address, price);
                const saved = Math.abs(perchPriceForUser - price);
                setPerchPriceData({ price, perchPriceForUser, saved });
            }
        };

        fetchData();
    }, [address, price]);
    const queryResult = useQuery(['perch-price', address], async () => perchPriceData, {
        enabled: perchPriceData !== null,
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

const PerchContext = React.createContext<TUserPerches>(defaultState);
const PerchProvider: FC<PerchProviderProps> = (props) => {
    const [nftId, setNftId] = useState(defaultState.nftId);
    const { data: duckDetails } = useDuckDetailsV2(nftId);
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

    return <PerchContext.Provider value={contextValue}>{props.children}</PerchContext.Provider>;
};
export { PerchContext, PerchProvider };
