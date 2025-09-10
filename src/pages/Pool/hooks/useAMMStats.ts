/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';

import { Balance } from '$shared/services/AMM-pool';
import { AssetDetails } from '$shared/types';

import useAuth from '$/hooks/useAuth';
import AMMPoolService from '$/services/api/AMM-pool';

import { TokenList } from '../types';
import { ONE_MINUTE, ONE_SECOND } from '$shared/constants';
import { fixFloat } from '$/utils/formatNumber';

export const AMMStatsQueryKey = (): string[] => ['AMM-stats'];

type AMMStats = {
    pool?: TokenList | null;
    detailsAssets: AssetDetails[] | null;
};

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
    availableToClaimByAsset: Array<{ assetKey: string; value: number }>;
    alreadyClaimedByAsset: Array<{ assetKey: string; value: number }>;
    dailyRevenue: number;
    dailyVolume: number;
    monthlyVolume: Array<[number, number]> | Array<[string, number]>;
    annualVolume: Array<[number, number]> | Array<[string, number]>;
    refetch: () => void;
} => {
    const { userAddress, isAuth } = useAuth();

    const poolStateQuery = useQuery({
        queryKey: ['poolState', pool?.address],
        queryFn: async () => {
            if (!pool?.address) return { dataMap: new Map(), globalBalances: [], tokenWeights: [] };

            const data = await AMMPoolService.getState(pool.address);
            const dataMap = new Map();
            const globalBalances: Array<{ key: string; value: any; address?: string }> = [];
            const tokenWeights: Array<{ key: string; value: any; address?: string }> = [];

            data.forEach((kv) => {
                dataMap.set(kv.key, kv.value);
                if (kv.key.match('global_.*?_balance')) {
                    globalBalances.push(kv);
                }
                if (kv.key.match('static_.*?_weight')) {
                    tokenWeights.push(kv);
                }
            });

            return { dataMap, globalBalances, tokenWeights };
        },
        enabled: Boolean(pool?.address),
        refetchInterval: 10 * ONE_SECOND,
    });

    const blockchainBalancesQuery = useQuery({
        queryKey: ['blockchainBalances', pool?.address],
        queryFn: async () => {
            if (!pool?.address) return new Map();
            const data = await AMMPoolService.getBlockchainBalances(pool.address);
            const dataMap = new Map();
            data.forEach((kv: any) => {
                dataMap.set(kv.assetId, kv.balance);
            });

            return dataMap;
        },
        enabled: Boolean(pool?.address),
        refetchInterval: 10 * ONE_SECOND,
    });

    const balancesQuery = useQuery({
        queryKey: ['balances', pool?.address, poolStateQuery.data?.globalBalances, poolStateQuery.data?.tokenWeights],
        queryFn: async () => {
            if (!pool?.address || !detailsAssets?.length || !poolStateQuery.data) {
                return [];
            }

            return AMMPoolService.getBalances(
                poolStateQuery.data.globalBalances,
                poolStateQuery.data.tokenWeights,
                detailsAssets,
            );
        },
        enabled: Boolean(pool?.address && detailsAssets?.length && poolStateQuery.data),
        refetchInterval: 10 * ONE_SECOND,
    });

    const dailyRevenueQuery = useQuery({
        queryKey: [
            'dailyRevenue',
            pool?.address,
            poolStateQuery.data?.tokenWeights,
            poolStateQuery.data?.globalBalances,
        ],
        queryFn: async () => {
            if (!pool?.address || !poolStateQuery.data) return 0;

            return AMMPoolService.getPoolDailyRevenue(
                pool.address,
                poolStateQuery.data.tokenWeights,
                poolStateQuery.data.globalBalances,
            );
        },
        enabled: Boolean(pool?.address && poolStateQuery.data),
        refetchInterval: 10 * ONE_SECOND,
    });

    const dailyVolumeQuery = useQuery({
        queryKey: [
            'dailyVolume',
            pool?.address,
            poolStateQuery.data?.tokenWeights,
            poolStateQuery.data?.globalBalances,
        ],
        queryFn: async () => {
            if (!pool?.address || !poolStateQuery.data) return 0;

            return AMMPoolService.getPoolDailyVolume(
                pool.address,
                poolStateQuery.data.tokenWeights,
                poolStateQuery.data.globalBalances,
            );
        },
        enabled: Boolean(pool?.address && poolStateQuery.data),
        refetchInterval: 10 * ONE_SECOND,
    });

    const monthlyVolumeQuery = useQuery({
        queryKey: [
            'monthlyVolume',
            pool?.address,
            poolStateQuery.data?.tokenWeights,
            poolStateQuery.data?.globalBalances,
        ],
        queryFn: async () => {
            if (!pool?.address || !poolStateQuery.data) return [[0, 0]] as Array<[number, number]>;

            return AMMPoolService.getPoolMonthlyVolume(
                pool.address,
                poolStateQuery.data.tokenWeights,
                poolStateQuery.data.globalBalances,
            );
        },
        enabled: Boolean(pool?.address && poolStateQuery.data),
        refetchInterval: 10 * ONE_MINUTE,
    });

    const annualVolumeQuery = useQuery({
        queryKey: [
            'annualVolume',
            pool?.address,
            poolStateQuery.data?.tokenWeights,
            poolStateQuery.data?.globalBalances,
        ],
        queryFn: async () => {
            if (!pool?.address || !poolStateQuery.data) return [[0, 0]] as Array<[number, number]>;

            return AMMPoolService.getPoolAnnualVolume(
                pool.address,
                poolStateQuery.data.tokenWeights,
                poolStateQuery.data.globalBalances,
            );
        },
        enabled: Boolean(pool?.address && poolStateQuery.data),
    });

    const balances = useMemo(() => {
        if (!balancesQuery.data) {
            console.warn('[useAMMStats] No balances data', { balancesQuery });
        }
        return balancesQuery.data || [];
    }, [balancesQuery]);
    const liquidity = useMemo(() => {
        const value = balances.reduce((acc, { value }) => acc + value, 0);
        if (isNaN(value) || value === 0) {
            console.warn('[useAMMStats] Liquidity is NaN or zero', { balances });
        }
        return value;
    }, [balances]);

    const poolState = useMemo(() => poolStateQuery.data?.dataMap || new Map(), [poolStateQuery.data]);
    const blockchainBalances = useMemo(() => blockchainBalancesQuery.data || new Map(), [blockchainBalancesQuery.data]);

    const userShare = useMemo(() => {
        if (!isAuth || !poolState) return 0;
        return (poolState.get(`${userAddress}_indexStaked`) ?? 0) / (poolState.get(`global_poolToken_amount`) ?? 1);
    }, [isAuth, poolState, userAddress]);

    const userIndexStacked = useMemo(() => {
        if (!isAuth || !poolState) return 0;
        return poolState.get(`${userAddress}_indexStaked`) ?? 0;
    }, [isAuth, poolState, userAddress]);

    const alreadyClaimed = useMemo(() => {
        if (!isAuth || !poolState || !balances.length) return 0;

        return balances.reduce(
            (acc, balance) =>
                acc +
                ((poolState.get(`${userAddress}_lastCheck_${balance.assetId}_claimed`) ?? 0) / balance.decimals) *
                    balance.price,
            0,
        );
    }, [isAuth, poolState, balances, userAddress]);

    const alreadyClaimedByAsset = useMemo(() => {
        if (!isAuth || !poolState || !balances.length) return [];
        const balanceTest = balances.map((balance) => {
            const assetValue =
                (poolState.get(`${userAddress}_lastCheck_${balance.assetId}_claimed`) ?? 0) / balance.decimals;
            return {
                assetKey: balance.assetKey,
                value: fixFloat(assetValue, { maxDecimals: 4 }),
            };
        });

        return balanceTest;
    }, [isAuth, poolState, balances, userAddress]);

    const calculateTokenAvailableReward = useCallback(
        (balance: Balance) => {
            if (!poolState || !blockchainBalances || !isAuth) return { balance: 0, value: 0 };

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
        },
        [poolState, blockchainBalances, isAuth, userAddress],
    );

    const availableToClaim = useMemo(() => {
        if (!balances.length) return 0;

        const reward = balances.reduce((acc, balance) => acc + (calculateTokenAvailableReward(balance).value || 0), 0);

        return Math.floor(reward * 100) / 100;
    }, [balances, calculateTokenAvailableReward]);

    const availableToClaimByAsset = useMemo(() => {
        if (!balances.length) return [];

        return balances.map((balance) => ({
            assetKey: balance.assetKey,
            value: fixFloat(calculateTokenAvailableReward(balance).balance, { maxDecimals: 4 }),
        }));
    }, [balances, calculateTokenAvailableReward]);

    const refetch = useCallback(() => {
        poolStateQuery.refetch();
        blockchainBalancesQuery.refetch();
        balancesQuery.refetch();
        dailyRevenueQuery.refetch();
        dailyVolumeQuery.refetch();
        monthlyVolumeQuery.refetch();
    }, [
        poolStateQuery,
        blockchainBalancesQuery,
        balancesQuery,
        dailyRevenueQuery,
        dailyVolumeQuery,
        monthlyVolumeQuery,
    ]);

    return {
        liquidity,
        balances,
        userShare,
        userIndexStacked,
        availableToClaim,
        availableToClaimByAsset,
        alreadyClaimed,
        alreadyClaimedByAsset,
        dailyRevenue: dailyRevenueQuery.data || 0,
        dailyVolume: dailyVolumeQuery.data || 0,
        monthlyVolume: monthlyVolumeQuery.data || [[0, 0]],
        annualVolume: annualVolumeQuery.data || [[0, 0]],
        refetch,
    };
};
