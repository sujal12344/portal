/* eslint-disable @typescript-eslint/no-explicit-any */
import Color from 'color';

import CommonBreedingService from '$shared/services/breeding';

import { DUXPLORER_URL } from '$/constants';

import assetsService from '../assets';
import helperService from '../helper';
import transactionService from '../transaction';

class FrontendBreedingService extends CommonBreedingService {
    DUXPLORER_URL = DUXPLORER_URL;

    helperService = helperService;

    transactionService = transactionService;

    assetsService = assetsService;

    groupByFarmPower = (possiblePatternsWithFarmPower: any[]): any[] => {
        // eslint-disable-next-line new-cap
        const color = Color('#41a4ff');
        const groupedByFarmPower: Record<string, any> = {};
        possiblePatternsWithFarmPower.forEach((pattern) => {
            const farmPower = pattern.farmPower;
            const key = `${farmPower}`;
            if (!groupedByFarmPower.hasOwnProperty(key)) {
                groupedByFarmPower[key] = {
                    probability: 0,
                    farmPower: pattern.farmPower,
                    genotype: pattern.genotype,
                };
            }
            groupedByFarmPower[key].probability += pattern.probability;
        });
        return Object.values(groupedByFarmPower)
            .sort((a: any, b: any) => {
                const keyA = parseFloat(a.farmPower);
                const keyB = parseFloat(b.farmPower);
                if (keyA < keyB) return 1;
                if (keyA > keyB) return -1;
                return 0;
            })
            .map((val, index) => ({
                ...val,
                color: color.darken(0.23 * index).hex(),
            }));
    };

    groupByRarity = (possiblePatternsWithRarity: any[]): any[] => {
        const groupedByRarity: Record<string, any> = {};
        // eslint-disable-next-line new-cap
        const color = Color('#41a4ff');

        possiblePatternsWithRarity.forEach((pattern) => {
            const rarity = Math.round(pattern.rarity);
            const key = `_${rarity}`;
            if (!groupedByRarity.hasOwnProperty(key)) {
                groupedByRarity[key] = {
                    probability: 0,
                    rarity,
                    genotype: pattern.genotype,
                };
            }
            groupedByRarity[key].probability += pattern.probability;
        });

        return Object.values(groupedByRarity)
            .sort((a: any, b: any) => {
                const keyA = parseFloat(a.probability);
                const keyB = parseFloat(b.probability);
                if (keyA < keyB) return 1;
                if (keyA > keyB) return -1;
                return 0;
            })
            .map((val, index) => ({
                ...val,
                color: color.darken(0.23 * index).hex(),
            }));
    };
}

export default FrontendBreedingService;
