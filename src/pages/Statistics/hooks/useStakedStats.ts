import { NODE_URL } from '$/constants';
import { getAddress } from '$shared/domain/constants';
import { useEffect, useState } from 'react';

type DataItem = string | number | boolean;

const FARMING_DAPPS = {
    canine: getAddress('CANINES_FARMING_DAPP'),
    feline: getAddress('FELINES_FARMING_DAPP'),
    eagle: getAddress('EAGLES_FARMING_DAPP'),
};
const URL = NODE_URL;
const CANINE_NODE_DAPP = getAddress('CANINE_NODE_DAPP');

const useStakedStats = () => {
    const [stats, setStats] = useState({
        canine: { global: 0, globalFp: 0 },
        feline: { global: 0, globalFp: 0 },
        eagle: { global: 0, globalFp: 0 },
        wavesBalance: 0,
    });

    useEffect(() => {
        const calculateValues = (data: Map<string, DataItem>, token: string) => {
            let farmingPower = 0;
            const globalToken = Number(data.get(`global_${token}_balance`));
            const decimals = 1e8 as integer;
            data.forEach((value, key) => {
                if (key.includes('farmingPower')) farmingPower += Number(value);
            });
            const globalFp = (globalToken / farmingPower) * 1000;
            return {
                global: Number((globalToken / decimals).toFixed(2)),
                globalFp: Number((globalFp / decimals).toFixed(2)),
            };
        };

        const convertData = (data: Array<{ key: string; value: DataItem }>) => {
            const map = new Map();
            data.forEach((kv) => {
                map.set(kv.key, kv.value);
            });
            return map;
        };

        const fetchData = async () => {
            try {
                const [canineResponse, felineResponse, eagleResponse] = await Promise.all([
                    fetch(`${URL}/addresses/data/${FARMING_DAPPS.canine}`),
                    fetch(`${URL}/addresses/data/${FARMING_DAPPS.feline}`),
                    fetch(`${URL}/addresses/data/${FARMING_DAPPS.eagle}`),
                ]);

                if (!canineResponse.ok || !felineResponse.ok || !eagleResponse.ok) {
                    throw new Error('HTTP error while fetching data');
                }

                let wavesBalance = 0;
                try {
                    const balanceResponse = await fetch(`${URL}/addresses/balance/${CANINE_NODE_DAPP}`);
                    if (!balanceResponse.ok) {
                        throw new Error('HTTP error while fetching balance');
                    }
                    const balanceData = await balanceResponse.json();
                    wavesBalance = balanceData.balance ?? 0;
                } catch (err) {
                    console.error(err);
                }

                const felineData = await felineResponse.json();
                const feline = convertData(felineData);
                const canineData = await canineResponse.json();
                const canine = convertData(canineData);
                const eagleData = await eagleResponse.json();
                const eagle = convertData(eagleData);
                setStats({
                    canine: calculateValues(canine, 'WAVES'),
                    feline: calculateValues(feline, 'PETE'),
                    eagle: calculateValues(eagle, 'PZL'),
                    wavesBalance: wavesBalance,
                });
            } catch (err) {
                console.error(err);
            }
        };
        fetchData();
    }, []);

    return stats;
};

export default useStakedStats;
