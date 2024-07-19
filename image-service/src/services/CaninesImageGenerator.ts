import type { DuckConnections } from '$shared/types';
import { Worlds } from '$shared/enums';
import { unique } from '$shared/utils';

import type { BeachProperties } from '../types';
import { WORLD } from './imageGenerator/constants';
import { fileResolver, folderContents, isInWars, readFile } from '../utils';
import { CANINE_PARAMETER, COMMON_CANINE_STYLE } from './imageGenerator/constantsCanine';

const JACKPOTS = folderContents('/canines/complete');
const STYLES = folderContents('/styles');
const ITEMS = folderContents('/items');

const getItemPath = fileResolver((name: string) => `/items/${name}.svg`);
const getStylesPath = fileResolver((name: string) => `/styles/${name}.css`);
const getCompleteCaninePath = fileResolver((genotype: string) => `/canines/complete/${genotype}.svg`);

const getStyles = (name: string): string | undefined =>
    STYLES.includes(`${name}.css`) ? readFile(getStylesPath, name) : undefined;

const getItem = (name: string): string | undefined =>
    ITEMS.includes(`${name}.svg`) ? readFile(getItemPath, name) : undefined;

class CanineImageGenerator {
    protected genotype: string;

    protected geneParts: string[];

    protected isPerched?: boolean;

    protected perchColor?: string;

    protected perchProperties?: BeachProperties;

    protected world?: Worlds;

    protected items?: DuckConnections;

    protected grayscale?: boolean;

    constructor(
        genotype: string,
        options: {
            perchColor?: string;
            perchProperties?: BeachProperties;
            world?: Worlds;
            items?: DuckConnections;
            grayscale?: boolean;
        } = {},
    ) {
        const isInWorld = options.world !== Worlds.None;
        this.genotype = genotype;
        this.geneParts = genotype.split('').map((gene) => gene);
        this.isPerched = !isInWorld && !!options.perchColor;
        this.perchColor = options.perchColor ?? null;
        this.perchProperties = !isInWorld ? options.perchProperties : { styles: '', image: '' };
        this.world = options.world ?? Worlds.None;
        this.items = options.items ?? {};
        this.grayscale = options.grayscale;
    }

    protected getBackground(): string {
        return '';
    }

    protected getFirstLayer(): string {
        return '';
    }

    protected getLeftWing(): string {
        if (isInWars(this.world)) {
            return '';
        }
        if ('LEFT_WING' in this.items) {
            return getItem(this.items.LEFT_WING) ?? CANINE_PARAMETER.leftWing[this.geneParts[5]];
        }

        return CANINE_PARAMETER.leftWing[this.geneParts[5]];
    }

    protected getTail(): string {
        if ('TAIL' in this.items) {
            return getItem(this.items.TAIL) ?? CANINE_PARAMETER.tail[this.geneParts[7]];
        }

        return CANINE_PARAMETER.tail[this.geneParts[7]];
    }

    protected getRightWing(): string {
        if ('RIGHT_WING' in this.items) {
            return getItem(this.items.RIGHT_WING) ?? CANINE_PARAMETER.rightWing[this.geneParts[6]];
        }

        return CANINE_PARAMETER.rightWing[this.geneParts[6]];
    }

    protected getEyes(): string {
        return CANINE_PARAMETER.eyes[this.geneParts[2]];
    }

    protected getBeak(): string {
        return CANINE_PARAMETER.beak[this.geneParts[3]];
    }

    protected getEyebrows(): string {
        if ('HELMET' in this.items) {
            return '';
        }
        if ('MASK' in this.items) {
            return getItem(this.items.MASK) ?? CANINE_PARAMETER.eyebrows[this.geneParts[1]];
        }
        return CANINE_PARAMETER.eyebrows[this.geneParts[1]];
    }

    protected getBody(): string {
        return CANINE_PARAMETER.body[this.geneParts[4]];
    }

    protected getHead(): string {
        return CANINE_PARAMETER.head[this.geneParts[4]];
    }

    protected getAccessory(): string {
        if ('TOP' in this.items) {
            return getItem(this.items.TOP) ?? CANINE_PARAMETER.body[this.geneParts[4]];
        }

        return CANINE_PARAMETER.accessories[this.geneParts[4]];
    }

    protected getOnHead(): string {
        if ('HELMET' in this.items) {
            return getItem(this.items.HELMET) ?? CANINE_PARAMETER.onHead[this.geneParts[0]];
        }
        if ('HEAD' in this.items) {
            return getItem(this.items.HEAD) ?? CANINE_PARAMETER.onHead[this.geneParts[0]];
        }

        return CANINE_PARAMETER.onHead[this.geneParts[0]];
    }

    protected getCanineStyles(): string {
        if (this.isPerched && STYLES.includes(`${this.genotype}_PERCHED.css`)) {
            return readFile(getStylesPath, `${this.genotype}_PERCHED`);
        }
        if (this.isPerched && STYLES.includes(`${this.genotype}_ON_PERCH.css`)) {
            return readFile(getStylesPath, `${this.genotype}_ON_PERCH`);
        }

        if (STYLES.includes(`${this.genotype}.css`)) {
            return readFile(getStylesPath, this.genotype);
        }

        const items = Object.values(this.items);
        const stylesArray =
            items.length > 0 ? items.map(getStyles) : this.geneParts.map((gens) => getStyles(`CANI-${gens}`));

        return unique(this.geneParts)
            .map((part) => COMMON_CANINE_STYLE[part])
            .concat(stylesArray)
            .join('\n');
    }

    getComputedBodyParts(): string {
        return `
${this.getTail()}
${this.getLeftWing()}
${this.getBody()}
${this.getHead()}
${this.getAccessory()}
${getItem(this.items.BACK) ?? ''}
${getItem(this.items.ACCESSORY) ?? ''}
${this.getEyes()}
${this.getBeak()}
${this.getOnHead()}
${this.getRightWing()}
${this.getEyebrows()}
${getItem(this.items.PET) ?? ''}
${getItem(WORLD[this.world]) ?? ''}`;
    }

    getComputedStyles(): string {
        return `
${this.getCanineStyles()}
${this.perchProperties.styles}
${getStyles(WORLD[this.world]) ?? ''}`;
    }

    getBodyParts(): string {
        if (this.isPerched && JACKPOTS.includes(`${this.genotype}_PERCHED.svg`)) {
            return readFile(getCompleteCaninePath, `${this.genotype}_PERCHED`);
        }
        if (this.isPerched && JACKPOTS.includes(`${this.genotype}_ON_PERCH.svg`)) {
            return readFile(getCompleteCaninePath, `${this.genotype}_ON_PERCH`);
        }
        if (JACKPOTS.includes(`${this.genotype}.svg`)) {
            return readFile(getCompleteCaninePath, this.genotype);
        }
        return this.getComputedBodyParts();
    }

    getComputedCanine(): string {
        return `
${this.getBackground()}
${this.perchProperties.image}
${this.getBodyParts()}
${this.getFirstLayer()}
`;
    }
}

export default CanineImageGenerator;
