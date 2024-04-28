/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from 'react';
import { useQuery } from 'react-query';

import { Balance } from '$shared/services/AMM-pool';
import { AssetDetails } from '$shared/types';

import AMMPoolService from '$/services/api/AMM-pool';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import { TokenList } from '../types';

export const AMMStatsQueryKey = (): string[] => ['AMM-stats'];

type AMMStats = {
    pool?: TokenList | null;
    detailsAssets: AssetDetails[] | null;
};
// eslint-disable-next-line import/prefer-default-export
export const useAMMStats = ({
    pool,
    detailsAssets,
}: AMMStats): {
    liquidity: number;
    balances: Balance[];
    userShare: number;
    userIndexStacked: number;
    availableToClaim: number;
    alreadyClaimed: number;
    dailyRevenue: number;
    dailyVolume: number;
    monthlyVolume: Array<[number, number]>;
    refetch: () => void;
} => {
    const { userAddress, isAuth } = useAuth();

    const [liquidity, setLiquidity] = useState<number>(0);
    const [balances, setBalances] = useState<Balance[]>([]);
    const [userShare, setUserShare] = useState<number>(0);
    const [userIndexStacked, setUserIndexStacked] = useState<number>(0);
    const [availableToClaim, setAvailableToClaim] = useState<number>(0);
    const [alreadyClaimed, setAlreadyClaimed] = useState<number>(0);

    const [poolState, setPoolState] = useState<Map<string, any>>(new Map());
    const [blockchainBalances, setBlockchainBalances] = useState<Map<string, any>>(new Map());
    const [dailyRevenue, setDailyRevenue] = useState<number>(0);
    const [dailyVolume, setDailyVolume] = useState<number>(0);
    const [monthlyVolume, setMonthlyVolume] = useState<Array<[number, number]>>([[0, 0]]);
    const [globalBalances, setGlobalBalances] = useState<Array<{ key: string; value: any; address?: string }>>([]);
    const [tokenWeights, setTokenWeights] = useState<Array<{ key: string; value: any; address?: string }>>([]);

    const downloadBlockchainBalances = useEffectiveCallback(async (address) => {
        const data = await AMMPoolService.getBlockchainBalances(address);
        const dataMap = new Map();
        data.forEach((kv: any) => {
            dataMap.set(kv.assetId, kv.balance);
        });
        setBlockchainBalances(dataMap);
    });

    const downloadPoolState = useEffectiveCallback(async (address) => {
        if (pool?.address && detailsAssets?.length) {
            const data = await AMMPoolService.getState(address);
            const dataMap = new Map();
            const globalBalances: Array<{ key: string; value: any; address?: string }> = [];
            const tokenWeights: Array<{ key: string; value: any; address?: string }> = [];

            data.forEach((kv) => {
                dataMap.set(kv.key, kv.value);
                if (kv.key.match('global_.*?_balance')) {
                    globalBalances.push(kv);
                }
                if (kv.key.match('static_.*?_weight')) {
                    // TODO: Issue, tokens can have the exac
                    tokenWeights.push(kv);
                }
            });

            const balances = await AMMPoolService.getBalances(globalBalances, tokenWeights, detailsAssets);
            setBalances(balances);
            setLiquidity(balances.reduce((acc, { value }) => acc + value, 0));
            if (isAuth) {
                const alreadyClaimed = balances.reduce(
                    (acc, balance) =>
                        acc +
                        ((dataMap.get(`${userAddress}_lastCheck_${balance.assetId}_claimed`) ?? 0) / balance.decimals) *
                            balance.price,
                    0,
                );
                setUserShare(
                    (dataMap.get(`${userAddress}_indexStaked`) ?? 0) / (dataMap.get(`global_poolToken_amount`) ?? 1),
                );
                setUserIndexStacked(dataMap.get(`${userAddress}_indexStaked`) ?? 0);
                setAlreadyClaimed(alreadyClaimed);
            }
            setGlobalBalances(globalBalances);
            setTokenWeights(tokenWeights);
            setPoolState(dataMap);
        }
    });

    const calculateTokenAvailableReward = (balance: Balance) => {
        const tokenId = balance.assetId;
        const decimals = balance.decimals;
        const balanceToDistr1 = blockchainBalances.get(tokenId) - poolState.get(`global_${tokenId}_balance`);
        const tokenBalanceLastCheck = Number(poolState.get(`global_lastCheck_${tokenId}_earnings`));
        const newEarnings = Math.max(balanceToDistr1, tokenBalanceLastCheck) - tokenBalanceLastCheck;

        const totalStaked = poolState.get('global_indexStaked');

        const currentInterest =
            totalStaked === 0
                ? 0
                : poolState.get(`global_lastCheck_${tokenId}_interest`) + (newEarnings * decimals) / totalStaked;

        const lastCheckUserInterestVal = poolState.get(`${userAddress}_lastCheck_${tokenId}_interest`);
        const lastCheckUserInterest = lastCheckUserInterestVal ?? 0;

        const tokenBalance =
            Math.floor(
                ((currentInterest - lastCheckUserInterest) * (poolState.get(`${userAddress}_indexStaked`) ?? 0)) /
                    decimals,
            ) / decimals;

        const tokenValue = tokenBalance * balance.price;
        if (!tokenBalance) {
            return { balance: 0, value: 0 };
        }

        return { balance: tokenBalance, value: Math.floor(tokenValue * 100) / 100 };
    };

    const calculateTotalRewardValue = useEffectiveCallback(() => {
        const reward = balances.reduce((acc, balance) => acc + calculateTokenAvailableReward(balance).value, 0);

        return Math.floor(reward * 100) / 100;
    });

    const getRevenueTokensValue = useEffectiveCallback(async () => {
        const poolRevenue = await AMMPoolService.getPoolDailyRevenue(pool?.address || '', tokenWeights, globalBalances);
        setDailyRevenue(poolRevenue);
    });

    const getVolumeTokensValue = useEffectiveCallback(async () => {
        const poolDailyVolume = await AMMPoolService.getPoolDailyVolume(
            pool?.address || '',
            tokenWeights,
            globalBalances,
        );
        setDailyVolume(poolDailyVolume);
    });

    const getMonthlyVolumeData = useEffectiveCallback(async () => {
        const poolMonthlyVolume = await AMMPoolService.getPoolMonthlyVolume(
            pool?.address || '',
            tokenWeights,
            globalBalances,
        );
        setMonthlyVolume(poolMonthlyVolume);
    });

    const fetchData = useEffectiveCallback(async () => {
        if (pool?.address && detailsAssets?.length) {
            await Promise.all([
                downloadPoolState(pool?.address),
                downloadBlockchainBalances(pool?.address),
                getRevenueTokensValue(),
                getVolumeTokensValue(),
                getMonthlyVolumeData(),
            ]);
        }
    });

    useQuery(AMMStatsQueryKey(), () => fetchData(), { staleTime: 5000, refetchInterval: 10000 });

    useEffect(() => {
        const availableToClaim = calculateTotalRewardValue();
        setAvailableToClaim(availableToClaim);
    }, [calculateTotalRewardValue, balances, blockchainBalances]);

    return {
        liquidity,
        balances,
        userShare,
        refetch: fetchData,
        availableToClaim,
        alreadyClaimed,
        userIndexStacked,
        dailyRevenue,
        dailyVolume,
        monthlyVolume,
    };
};
