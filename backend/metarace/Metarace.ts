import type { DuckConnection } from '$shared/types';
import { ACHIEVEMENT_TYPES } from '$shared/constants';

import ducksService from '../services/DucksService';

export enum MetaraceNFTTypesEnum {
    Duck,
    Punk,
    Ape,
}

export const DuckGenerationsMods = {
    G: {
        speed: 5,
        weight: -6,
        control: 10,
    },
    H: {
        speed: 4.5,
        weight: -5,
        control: 8,
    },
    I: {
        speed: 4,
        weight: -4,
        control: 6,
    },
    J: {
        speed: 10,
        weight: -5,
        control: 15,
    },
    K: {
        speed: 3.5,
        weight: -2,
        control: 4,
    },
    L: {
        speed: 3,
        weight: -1,
        control: 2,
    },
    M: {
        speed: 2.5,
        weight: 1,
        control: 0,
    },
    N: {
        speed: 2,
        weight: 3,
        control: -2,
    },
    O: {
        speed: 1.5,
        weight: 5,
        control: -4,
    },
};

export const DuckGenoTypesMods = {
    A: {
        speed: 3,
        weight: -1,
        control: -1,
    },
    B: {
        speed: 1,
        weight: -1,
        control: 1,
    },
    C: {
        speed: 2,
        weight: 2,
        control: 0,
    },
    D: {
        speed: 2,
        weight: 2,
        control: -2,
    },
    E: {
        speed: 2,
        weight: -2,
        control: -2,
    },
    F: {
        speed: -2,
        weight: 1,
        control: 2,
    },
    G: {
        speed: 3,
        weight: 1,
        control: -1,
    },
    H: {
        speed: 3,
        weight: 1,
        control: 0,
    },
    I: {
        speed: 0,
        weight: -2,
        control: 1,
    },
    K: {
        speed: 2,
        weight: 0,
        control: -2,
    },
    L: {
        speed: 3,
        weight: -3,
        control: 1,
    },
    M: {
        speed: 1,
        weight: 1,
        control: -1,
    },
};

const JERSEY_SPEED_BONUS = 0.2;

interface IDuckParams {
    rarity: number;
    name: string;
    number: number;
    achievements: string[];
    connections: DuckConnection[] | undefined;
}

interface ITruckParameters {
    speed: number;
    weight: number;
    control: number;
}

export class Metarace {
    static getNFTParameters(type: MetaraceNFTTypesEnum, params: IDuckParams): ITruckParameters {
        if (type !== MetaraceNFTTypesEnum.Duck) {
            throw new Error('Not supported NFT type');
        }
        const { connections = [] } = params;
        const hasJersey = connections.some(({ item }) => item.name.startsWith('ART-JERSEY_'));

        const baseNumbers = {
            speed: 30,
            weight: 30,
            control: 30,
        };
        const rarityBonus = params.rarity / 10;
        const duckParams = ducksService.getDuckParametersFromGenotype(params.name);
        const initialOptions: ITruckParameters = {
            speed: baseNumbers.speed + rarityBonus + DuckGenerationsMods[duckParams.generation].speed,
            weight: baseNumbers.weight - rarityBonus + DuckGenerationsMods[duckParams.generation].weight,
            control: baseNumbers.control + rarityBonus + DuckGenerationsMods[duckParams.generation].control,
        };
        let genesMods: ITruckParameters;
        const separateGenes = duckParams.genoType.split('');
        if (duckParams.generation === 'J') {
            // jackpot
            genesMods = {
                speed: 16,
                weight: 16,
                control: 16,
            };
        } else {
            genesMods = {
                speed: separateGenes.reduce((acc: number, gene: string) => acc + DuckGenoTypesMods[gene].speed, 0),
                weight: separateGenes.reduce((acc: number, gene: string) => acc + DuckGenoTypesMods[gene].weight, 0),
                control: separateGenes.reduce((acc: number, gene: string) => acc + DuckGenoTypesMods[gene].control, 0),
            };
        }
        if (!params.number) {
            // eslint-disable-next-line no-param-reassign
            params.number = 20000;
        }
        const numberBonus: ITruckParameters = {
            speed: 10 / Math.sqrt(Math.sqrt(params.number)),
            weight: -(10 / Math.sqrt(Math.sqrt(params.number))),
            control: 10 / Math.sqrt(Math.sqrt(params.number)),
        };
        const achievementBonus: ITruckParameters = {
            control: params.achievements.reduce((acc: number, name: string) => {
                const type = ACHIEVEMENT_TYPES[name].color;
                switch (type) {
                    case 'silver': {
                        return acc + 3;
                    }
                    case 'golden': {
                        return acc + 5;
                    }
                    case 'platinum': {
                        return acc + 7;
                    }
                    default:
                        return acc;
                }
            }, 0),
            weight: 0,
            speed: params.achievements.reduce((acc: number, name: string) => {
                const type = ACHIEVEMENT_TYPES[name].color;
                switch (type) {
                    case 'silver': {
                        return acc + 1;
                    }
                    case 'golden': {
                        return acc + 2;
                    }
                    case 'platinum': {
                        return acc + 3;
                    }
                    default:
                        return acc;
                }
            }, 0),
        };
        let speed = initialOptions.speed + genesMods.speed + numberBonus.speed + achievementBonus.speed;

        if (hasJersey) {
            speed += speed * JERSEY_SPEED_BONUS;
        }

        return {
            speed,
            weight: initialOptions.weight + genesMods.weight + numberBonus.weight + achievementBonus.weight,
            control: initialOptions.control + genesMods.control + numberBonus.control + achievementBonus.control,
        };
    }
}
