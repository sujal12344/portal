/* eslint-disable @typescript-eslint/no-explicit-any */
import Color from 'color';

import CommonTurtlesBreedingService from '$shared/services/turtles-breeding';

import { DUXPLORER_URL } from '$/constants';

import helperService from '../helper';
import assetsService from '../assets';
import transactionService from '../transaction';

class FrontendTurtlesBreedingService extends CommonTurtlesBreedingService {
    DUXPLORER_URL = DUXPLORER_URL;

    helperService = helperService;

    transactionService = transactionService;

    assetsService = assetsService;

    groupByRarity = (possiblePatternsWithRarity: any[]): any[] => {
        const groupedByRarity: Record<string, any> = {};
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

export default FrontendTurtlesBreedingService;
