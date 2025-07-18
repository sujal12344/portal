import { ANIMAL_PREFIXES, Worlds } from '$shared/enums';
import type { DuckConnections } from '$shared/types';
import { unique } from '$shared/utils';

import type { PerchProperties, StakingItemProperties } from '../../../types';
import { AnimalPaths } from '../../../types/animals';
import { folderContents, readFile } from '../../../utils';
import AnimalImageGenerator, { getStyles, getStylesPath } from './AnimalImageGenerator';
import { COMMON_DUCK_STYLE, DUCK_PARAMETER, JACKPOT_ALIAS } from '../../constants/constantsDuck';
import { BULL_PARAMETER, COMMON_BULL_STYLE } from '../../constants/constantsBull';
import { CANINE_PARAMETER, COMMON_CANINE_STYLE } from '../../constants/constantsCanine';
import { COMMON_EAGLE_STYLE, EAGLE_PARAMETER } from '../../constants/constantsEagle';
import { COMMON_FELINE_STYLE, FELINE_PARAMETER } from '../../constants/constantsFeline';
import { COMMON_TURTLE_STYLE, TURTLE_PARAMETER } from '../../constants/constantsTurtle';

const STYLES = folderContents('/styles');

// Configuration for each animal type
const ANIMAL_CONFIGS = {
    [AnimalPaths.DUCK]: {
        parameter: DUCK_PARAMETER,
        commonStyle: COMMON_DUCK_STYLE,
        prefix: ANIMAL_PREFIXES.DUCK,
        path: AnimalPaths.DUCK,
        hasSpecialLogic: true,
    },
    [AnimalPaths.BULL]: {
        parameter: BULL_PARAMETER,
        commonStyle: COMMON_BULL_STYLE,
        prefix: ANIMAL_PREFIXES.BULL,
        path: AnimalPaths.BULL,
        hasSpecialLogic: false,
    },
    [AnimalPaths.CANINE]: {
        parameter: CANINE_PARAMETER,
        commonStyle: COMMON_CANINE_STYLE,
        prefix: ANIMAL_PREFIXES.CANI,
        path: AnimalPaths.CANINE,
        hasSpecialLogic: false,
    },
    [AnimalPaths.EAGLE]: {
        parameter: EAGLE_PARAMETER,
        commonStyle: COMMON_EAGLE_STYLE,
        prefix: ANIMAL_PREFIXES.EAGL,
        path: AnimalPaths.EAGLE,
        hasSpecialLogic: false,
    },
    [AnimalPaths.FELINE]: {
        parameter: FELINE_PARAMETER,
        commonStyle: COMMON_FELINE_STYLE,
        prefix: ANIMAL_PREFIXES.FELI,
        path: AnimalPaths.FELINE,
        hasSpecialLogic: false,
    },
    [AnimalPaths.TURTLE]: {
        parameter: TURTLE_PARAMETER,
        commonStyle: COMMON_TURTLE_STYLE,
        prefix: ANIMAL_PREFIXES.TURTLE,
        path: AnimalPaths.TURTLE,
        hasSpecialLogic: false,
    },
} as const;

type AnimalType = keyof typeof ANIMAL_CONFIGS;

class UnifiedAnimalImageGenerator extends AnimalImageGenerator {
    private config: (typeof ANIMAL_CONFIGS)[AnimalType];
    private druck?: string;

    constructor(
        animalType: AnimalType,
        genotype: string,
        options: {
            perchColor?: string;
            perchProperties?: PerchProperties;
            stakingItemProperties?: StakingItemProperties;
            world?: Worlds;
            druck?: string;
            items?: DuckConnections;
            grayscale?: boolean;
        } = {},
    ) {
        super(genotype, {
            perchColor: options.perchColor,
            stakingItemProperties: options.perchProperties || options.stakingItemProperties,
            world: options.world,
            items: options.items,
            grayscale: options.grayscale,
        });

        this.config = ANIMAL_CONFIGS[animalType];

        // Handle special druck logic for ducks
        if (animalType === AnimalPaths.DUCK && this.config.hasSpecialLogic) {
            const druck = options.druck ?? '1';
            this.geneParts = genotype.split('').map((gene) => (gene !== 'I' ? gene : `I_${druck}`));
            this.druck = druck;
        }
    }

    get ANIMAL_PARAMETER() {
        return this.config.parameter;
    }

    get COMMON_ANIMAL_STYLE() {
        return this.config.commonStyle;
    }

    get ANIMAL_PREFIXES() {
        return this.config.prefix;
    }

    get ANIMAL_PATH() {
        return this.config.path;
    }

    protected getAnimalStyles(): string {
        // Special logic for ducks
        if (this.ANIMAL_PATH === AnimalPaths.DUCK && this.config.hasSpecialLogic) {
            if (this.isStaked && STYLES.includes(`${this.genotype}_PERCHED.css`)) {
                return readFile(getStylesPath, `${this.genotype}_PERCHED`).concat(
                    ...Object.values(this.items).map(getStyles).join('\n'),
                );
            }
            if (this.isStaked && STYLES.includes(`${this.genotype}_ON_PERCH.css`)) {
                return readFile(getStylesPath, `${this.genotype}_ON_PERCH`).concat(
                    ...Object.values(this.items).map(getStyles).join('\n'),
                );
            }

            if (STYLES.includes(`${this.genotype}.css`)) {
                return readFile(getStylesPath, this.genotype).concat(
                    ...Object.values(this.items).map(getStyles).join('\n'),
                );
            }

            if (this.genotype in JACKPOT_ALIAS) {
                return readFile(getStylesPath, JACKPOT_ALIAS[this.genotype]);
            }
            if (this.isVPerched && STYLES.includes(`${this.genotype}_ON_VPERCH.css`)) {
                return readFile(getStylesPath, `${this.genotype}_ON_VPERCH`).concat(
                    ...Object.values(this.items).map(getStyles).join('\n'),
                );
            }
            if (this.isVPerched && STYLES.includes(`${this.genotype}_VPERCHED.css`)) {
                return readFile(getStylesPath, `${this.genotype}_VPERCHED`);
            }
            return unique(this.geneParts)
                .map((part) => COMMON_DUCK_STYLE[part])
                .concat(Object.values(this.items).map(getStyles))
                .join('\n');
        }

        // Default logic for other animals
        if (this.isStaked && STYLES.includes(`${this.genotype}_PERCHED.css`)) {
            return readFile(getStylesPath, `${this.genotype}_PERCHED`).concat(
                ...Object.values(this.items).map(getStyles).join('\n'),
            );
        }
        if (this.isStaked && STYLES.includes(`${this.genotype}_ON_PERCH.css`)) {
            return readFile(getStylesPath, `${this.genotype}_ON_PERCH`).concat(
                ...Object.values(this.items).map(getStyles).join('\n'),
            );
        }

        if (STYLES.includes(`${this.genotype}.css`)) {
            return readFile(getStylesPath, this.genotype).concat(
                ...Object.values(this.items).map(getStyles).join('\n'),
            );
        }

        const items = Object.values(this.items);
        const stylesArray = this.geneParts
            .map((gens) => getStyles(`${this.ANIMAL_PREFIXES}-${gens}`))
            .concat(items.map(getStyles)); // Always include base animal styles

        return unique(this.geneParts)
            .map((part) => this.COMMON_ANIMAL_STYLE[part])
            .concat(stylesArray)
            .join('\n');
    }
}

// Factory function to create the appropriate image generator
export const createAnimalImageGenerator = (
    animalType: AnimalType,
    genotype: string,
    options: {
        perchColor?: string;
        perchProperties?: PerchProperties;
        stakingItemProperties?: StakingItemProperties;
        world?: Worlds;
        druck?: string;
        items?: DuckConnections;
        grayscale?: boolean;
    } = {},
): UnifiedAnimalImageGenerator => {
    return new UnifiedAnimalImageGenerator(animalType, genotype, options);
};

export default UnifiedAnimalImageGenerator;
