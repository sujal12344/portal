import { CacheApi } from '$shared/types';
import express from 'express';
import cacheService from '../../services/CacheService';
import axios from 'axios';
import { NODE_URL } from '../../constants';
import { ADDRESS, ASSET } from '$shared/constants';

const StatisticsRoutes = express.Router();

StatisticsRoutes.get('/statistics/nfts', async (req, res) => {
    const { from, to } = req.query;

    const data = await cacheService.fetchNftStatistics(from && ({ from, to } as CacheApi.StatisticsTimeSeriesFilter));
    res.json(data);
});

StatisticsRoutes.get('/statistics/total-values', async (req, res) => {
    const { from, to } = req.query;

    const data = await cacheService.fetchStatisticsTotalValues(
        from && ({ from, to } as CacheApi.StatisticsTimeSeriesFilter),
    );

    res.json(data);
});

StatisticsRoutes.get('/statistics/time-series', async (req, res) => {
    const { from, to } = req.query;

    const data = await cacheService.fetchStatisticsTimeSeries(
        from && ({ from, to } as CacheApi.StatisticsTimeSeriesFilter),
    );

    res.json(data);
});

StatisticsRoutes.get('/statistics/owners', async (req, res) => {
    try {
        const data = await cacheService.fetchOwners();
        // TODO: enrich this with the amount of users that minted one nft in the last 24 hours.
        res.json({ ownersAmount: data });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: '[ERROR] FETCH STATISTICS OWNER DATA' });
    }
});

StatisticsRoutes.get('/statistics/dapps', async (req, res) => {
    const dapps = ADDRESS[process.env.NODE_ENV.toUpperCase()];

    res.json({ dapps });
});

StatisticsRoutes.get('/statistics/eggs', async (req, res) => {
    const EGG_ASSET_ID = ASSET[process.env.NODE_ENV.toUpperCase()].EGG;
    const data = await cacheService.fetchRichlist();
    const wallets = data.filter((item) => item.excluded).map((item) => item.address);
    const eggData = await axios.get(`${NODE_URL}/assets/details/${EGG_ASSET_ID}`);
    const eggsInGame = eggData.data.quantity;
    const totalWalletsBalance = await Promise.all(
        wallets.map(async (address) => {
            try {
                const response = await axios.get(`${NODE_URL}/assets/balance/${address}/${EGG_ASSET_ID}`);
                return response.data.balance || 0;
            } catch (error) {
                return 0;
            }
        }),
    ).then((balances) => balances.reduce((sum, balance) => sum + balance, 0));

    res.json({ totalCirculatingEggs: (eggsInGame - totalWalletsBalance) / 1e8, maxEggsSupply: eggsInGame / 1e8 });
});

StatisticsRoutes.get('/statistics/eggs-max', async (req, res) => {
    const EGG_ASSET_ID = ASSET[process.env.NODE_ENV.toUpperCase()].EGG;
    const eggData = await axios.get(`${NODE_URL}/assets/details/${EGG_ASSET_ID}`);
    const eggsInGame = eggData.data.quantity;

    res.json(eggsInGame / 1e8);
});

StatisticsRoutes.get('/statistics/eggs-circ', async (req, res) => {
    const EGG_ASSET_ID = ASSET[process.env.NODE_ENV.toUpperCase()].EGG;
    const data = await cacheService.fetchRichlist();
    const wallets = data.filter((item) => item.excluded).map((item) => item.address);
    const eggData = await axios.get(`${NODE_URL}/assets/details/${EGG_ASSET_ID}`);
    const eggsInGame = eggData.data.quantity;
    const totalWalletsBalance = await Promise.all(
        wallets.map(async (address) => {
            try {
                const response = await axios.get(`${NODE_URL}/assets/balance/${address}/${EGG_ASSET_ID}`);
                return response.data.balance || 0;
            } catch (error) {
                return 0;
            }
        }),
    ).then((balances) => balances.reduce((sum, balance) => sum + balance, 0));

    res.json((eggsInGame - totalWalletsBalance) / 1e8);
});

StatisticsRoutes.get('/statistics/craft', async (req, res) => {
    try {
        const THIRTY_DAYS_AGO = new Date();
        THIRTY_DAYS_AGO.setDate(THIRTY_DAYS_AGO.getDate() - 30);
        const ONE_DAY_AGO = new Date();
        ONE_DAY_AGO.setDate(ONE_DAY_AGO.getDate() - 1);

        const data = await cacheService.fetchMergedItems();
        const lastMonthData = data.filter((item) => new Date(item.mergedAt) >= THIRTY_DAYS_AGO);
        const todayData = data.filter((item) => new Date(item.mergedAt) >= ONE_DAY_AGO);

        const formatData = (array: CacheApi.CraftData[]) =>
            array.reduce(
                (acc, item) => {
                    const newCreatedItems = { ...acc.createdItems };
                    const newBurnedItems = { ...acc.burnedItems };

                    if (newCreatedItems[item.created.name]) {
                        newCreatedItems[item.created.name] += 1;
                    } else {
                        newCreatedItems[item.created.name] = 1;
                    }

                    item.burned.forEach((burnedItem) => {
                        if (newBurnedItems[burnedItem.name]) {
                            newBurnedItems[burnedItem.name] += 1;
                        } else {
                            newBurnedItems[burnedItem.name] = 1;
                        }
                    });

                    return {
                        ...acc,
                        totalAmountBurned: acc.totalAmountBurned + item.burned.length,
                        createdItems: newCreatedItems,
                        burnedItems: newBurnedItems,
                    };
                },
                {
                    totalAmountBurned: 0,
                    createdItems: {} as Record<string, number>,
                    burnedItems: {} as Record<string, number>,
                },
            );

        const allTime = formatData(data);
        const lastMonth = formatData(lastMonthData);
        const today = formatData(todayData);

        return res.json({
            allTime: {
                totalCrafted: data.length,
                totalBurned: allTime.totalAmountBurned,
                createdItems: allTime.createdItems,
                burnedItems: allTime.burnedItems,
            },
            lastMonth: {
                totalCrafted: lastMonthData.length,
                totalBurned: lastMonth.totalAmountBurned,
                createdItems: lastMonth.createdItems,
                burnedItems: lastMonth.burnedItems,
            },
            today: {
                totalCrafted: todayData.length,
                totalBurned: today.totalAmountBurned,
                createdItems: today.createdItems,
                burnedItems: today.burnedItems,
            },
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: '[ERROR] FETCH STATISTICS CRAFT DATA' });
    }
});

StatisticsRoutes.get('/statistics/marketplace/daily', async (req, res) => {
    const data = await cacheService.fetchMarketplaceStatisticsDaily();
    return res.json(data);
});

StatisticsRoutes.get('/statistics/marketplace', async (req, res) => {
    const data = await cacheService.fetchMarketplaceStatistics();
    return res.json(data);
});

StatisticsRoutes.get('/statistics/wallets/nfts-creation', async (req, res) => {
    const data = await cacheService.fetchNftsCreation();
    return res.json(data);
});

StatisticsRoutes.get('/statistics/ducks/interactions', async (req, res) => {
    const data = await cacheService.fetchDuckINteractions();
    return res.json(data);
});

export default StatisticsRoutes;
