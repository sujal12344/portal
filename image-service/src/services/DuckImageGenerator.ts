import type { DuckConnections } from '$shared/types';
import { Worlds } from '$shared/enums';
import { unique } from '$shared/utils';

import type { PerchProperties } from '../types';
import { COMMON_DUCK_STYLE, DUCK_PARAMETER, ITEM_PARTS, JACKPOT_ALIAS, WORLD } from './imageGenerator/constants';
import { fileResolver, folderContents, isInMetarace, isInWars, readFile } from '../utils';

const JACKPOTS = folderContents('/ducks/complete');
const STYLES = folderContents('/styles');
const ITEMS = folderContents('/items');
const BACKGROUNDS = folderContents('/ducks/parts/background');
const FIRST_LAYERS = folderContents('/ducks/parts/first-layer');

const getItemPath = fileResolver((name: string) => `/items/${name}.svg`);
const getDuckFirstLayerPath = fileResolver((genotype: string) => `/ducks/parts/first-layer/${genotype}.svg`);
const getDuckBackgroundPath = fileResolver((genotype: string) => `/ducks/parts/background/${genotype}.svg`);
const getCompleteDuckPath = fileResolver((genotype: string) => `/ducks/complete/${genotype}.svg`);
const getStylesPath = fileResolver((name: string) => `/styles/${name}.css`);

const getStyles = (name: string): string | undefined =>
    STYLES.includes(`${name}.css`) ? readFile(getStylesPath, name) : undefined;
const getItem = (name: string): string | undefined =>
    ITEMS.includes(`${name}.svg`) ? readFile(getItemPath, name) : undefined;

class DuckImageGenerator {
    protected genotype: string;

    protected geneParts: string[];

    protected isPerched?: boolean;

    protected isVPerched?: boolean;

    protected perchColor?: string;

    protected perchProperties?: PerchProperties;

    protected world?: Worlds;

    protected druck?: string;

    protected items?: DuckConnections;

    protected grayscale?: boolean;

    constructor(
        genotype: string,
        options: {
            perchColor?: string;
            perchProperties?: PerchProperties;
            world?: Worlds;
            druck?: string;
            items?: DuckConnections;
            grayscale?: boolean;
        } = {},
    ) {
        const druck = options.druck ?? '1';
        const isInWorld = options.world !== Worlds.None;
        this.genotype = genotype;
        this.geneParts = genotype.split('').map((gene) => (gene !== 'I' ? gene : `I_${druck}`));
        this.isPerched = !isInWorld && !!options.perchColor;
        this.isVPerched = options.perchColor === 'P';
        this.perchColor = this.isVPerched ? 'P' : options.perchColor;
        this.perchProperties = !isInWorld ? options.perchProperties : { styles: '', back: '', front: '' };
        this.world = options.world ?? Worlds.None;
        this.druck = druck;
        this.items = options.items ?? {};
        this.grayscale = options.grayscale;
    }

    protected getBackground(): string {
        if (BACKGROUNDS.includes(`${this.genotype}.svg`)) {
            return readFile(getDuckBackgroundPath, this.genotype);
        }

        if (this.world === Worlds.Metarace) {
            return readFile(getDuckBackgroundPath, 'SUIT');
        }

        return '';
    }

    protected getFirstLayer(): string {
        if (FIRST_LAYERS.includes(`${this.genotype}.svg`)) {
            return readFile(getDuckFirstLayerPath, this.genotype);
        }
        if (this.world === Worlds.Metarace) {
            return readFile(getDuckFirstLayerPath, 'SUIT');
        }

        return '';
    }

    protected getLeftWing(): string {
        if (isInWars(this.world) || isInMetarace(this.world)) {
            return '';
        }
        if ('LEFT_WING' in this.items) {
            return getItem(this.items.LEFT_WING) ?? DUCK_PARAMETER.leftWing[this.geneParts[5]];
        }

        return DUCK_PARAMETER.leftWing[this.geneParts[5]];
    }

    protected getTail(): string {
        if (isInWars(this.world)) {
            return ITEM_PARTS.JEDI.tail;
        }
        if (isInMetarace(this.world)) {
            return '';
        }
        if ('TAIL' in this.items) {
            return getItem(this.items.TAIL) ?? DUCK_PARAMETER.tail[this.geneParts[7]];
        }

        return DUCK_PARAMETER.tail[this.geneParts[7]];
    }

    protected getRightWing(): string {
        if (isInWars(this.world)) {
            return ITEM_PARTS.JEDI.rightWing;
        }
        if (isInMetarace(this.world)) {
            return '';
        }
        if ('RIGHT_WING' in this.items) {
            return getItem(this.items.RIGHT_WING) ?? DUCK_PARAMETER.rightWing[this.geneParts[6]];
        }

        return DUCK_PARAMETER.rightWing[this.geneParts[6]];
    }

    protected getEyes(): string {
        return DUCK_PARAMETER.eyes[this.geneParts[2]];
    }

    protected getBeak(): string {
        return DUCK_PARAMETER.beak[this.geneParts[3]];
    }

    protected getEyebrows(): string {
        if ('HELMET' in this.items) {
            return '';
        }
        if ('MASK' in this.items) {
            return getItem(this.items.MASK) ?? DUCK_PARAMETER.eyebrows[this.geneParts[1]];
        }
        return DUCK_PARAMETER.eyebrows[this.geneParts[1]];
    }

    protected getBody(): string {
        if (isInWars(this.world)) {
            return ITEM_PARTS.JEDI.body;
        }
        if (isInMetarace(this.world)) {
            return ITEM_PARTS.SUIT.body;
        }

        return DUCK_PARAMETER.body[this.geneParts[4]];
    }

    protected getHead(): string {
        if (isInWars(this.world)) {
            return ITEM_PARTS.JEDI.head;
        }
        if (isInMetarace(this.world)) {
            return ITEM_PARTS.SUIT.head;
        }

        return DUCK_PARAMETER.head[this.geneParts[4]];
    }

    protected getAccessory(): string {
        if (isInWars(this.world)) {
            return ITEM_PARTS.JEDI.accessories;
        }
        if (isInMetarace(this.world)) {
            return ITEM_PARTS.SUIT.accessories;
        }
        if ('TOP' in this.items) {
            return getItem(this.items.TOP) ?? DUCK_PARAMETER.body[this.geneParts[4]];
        }

        return DUCK_PARAMETER.accessories[this.geneParts[4]];
    }

    protected getOnHead(): string {
        if (isInMetarace(this.world)) {
            return ITEM_PARTS.SUIT.onHead;
        }
        if ('HELMET' in this.items) {
            return getItem(this.items.HELMET) ?? DUCK_PARAMETER.onHead[this.geneParts[0]];
        }
        if ('HEAD' in this.items) {
            return getItem(this.items.HEAD) ?? DUCK_PARAMETER.onHead[this.geneParts[0]];
        }

        return DUCK_PARAMETER.onHead[this.geneParts[0]];
    }

    protected getDuckStyles(): string {
        if (this.isPerched && STYLES.includes(`${this.genotype}_PERCHED.css`)) {
            return readFile(getStylesPath, `${this.genotype}_PERCHED`);
        }
        if (this.isPerched && STYLES.includes(`${this.genotype}_ON_PERCH.css`)) {
            return readFile(getStylesPath, `${this.genotype}_ON_PERCH`);
        }
        if (STYLES.includes(`${this.genotype}.css`)) {
            return readFile(getStylesPath, this.genotype);
        }
        if (this.genotype in JACKPOT_ALIAS) {
            return readFile(getStylesPath, JACKPOT_ALIAS[this.genotype]);
        }
        if (this.isVPerched && STYLES.includes(`${this.genotype}_ON_VPERCH.css`)) {
            return readFile(getStylesPath, `${this.genotype}_ON_VPERCH`);
        }
        if (this.isVPerched && STYLES.includes(`${this.genotype}_VPERCHED.css`)) {
            return readFile(getStylesPath, `${this.genotype}_VPERCHED`);
        }
        return unique(this.geneParts)
            .map((part) => COMMON_DUCK_STYLE[part])
            .concat(Object.values(this.items).map(getStyles))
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
${this.getDuckStyles()}
${this.perchProperties.styles}
${getStyles(WORLD[this.world]) ?? ''}`;
    }

    getBodyParts(): string {
        if (this.isPerched && JACKPOTS.includes(`${this.genotype}_PERCHED.svg`)) {
            return readFile(getCompleteDuckPath, `${this.genotype}_PERCHED`);
        }
        if (this.isPerched && JACKPOTS.includes(`${this.genotype}_ON_PERCH.svg`)) {
            return readFile(getCompleteDuckPath, `${this.genotype}_ON_PERCH`);
        }
        if (this.genotype in JACKPOT_ALIAS) {
            return readFile(getCompleteDuckPath, JACKPOT_ALIAS[this.genotype]);
        }
        if (JACKPOTS.includes(`${this.genotype}.svg`)) {
            return readFile(getCompleteDuckPath, this.genotype);
        }

        return this.getComputedBodyParts();
    }

    getComputedDuck(): string {
        return `
${this.getBackground()}
${this.perchProperties.back}
${this.getBodyParts()}
${this.perchProperties.front}
${this.getFirstLayer()}`;
    }
}

export default DuckImageGenerator;
