import type { DuckConnections } from '$shared/types';
import { Worlds } from '$shared/enums';
import { unique } from '$shared/utils';

import type { BeachProperties } from '../types';
import { WORLD } from './imageGenerator/constants';
import { COMMON_TURTLE_STYLE, TURTLE_PARAMETER } from './imageGenerator/constantsTurtle';
import { fileResolver, folderContents, isInMetarace, isInWars, readFile } from '../utils';

const JACKPOTS = folderContents('/turtles/complete');
const STYLES = folderContents('/styles');
const ITEMS = folderContents('/items');

const getItemPath = fileResolver((name: string) => `/items/${name}.svg`);
const getTurtleFirstLayerPath = fileResolver((genotype: string) => `/turtles/parts/first-layer/${genotype}.svg`);
const getTurtleBackgroundPath = fileResolver((genotype: string) => `/turtles/parts/background/${genotype}.svg`);
const getStylesPath = fileResolver((name: string) => `/styles/${name}.css`);
const getCompleteTurtlePath = fileResolver((genotype: string) => `/turtles/complete/${genotype}.svg`);

const getStyles = (name: string): string | undefined =>
    STYLES.includes(`${name}.css`) ? readFile(getStylesPath, name) : undefined;
const getItem = (name: string): string | undefined =>
    ITEMS.includes(`${name}.svg`) ? readFile(getItemPath, name) : undefined;

class TurtleImageGenerator {
    protected genotype: string;

    protected geneParts: string[];

    protected isPerched?: boolean;

    protected beachColor?: string;

    protected beachProperties?: BeachProperties;

    protected world?: Worlds;

    protected druck?: string;

    protected items?: DuckConnections;

    protected grayscale?: boolean;

    constructor(
        genotype: string,
        options: {
            beachColor?: string;
            beachProperties?: BeachProperties;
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
        this.isPerched = !isInWorld && !!options.beachColor;
        this.beachColor = options.beachColor ?? null;
        this.beachProperties = !isInWorld ? options.beachProperties : { styles: '', image: '' };
        this.world = options.world ?? Worlds.None;
        this.druck = druck;
        this.items = options.items ?? {};
        this.grayscale = options.grayscale;
    }

    protected getBackground(): string {
        if (this.world === Worlds.Metarace) {
            return readFile(getTurtleBackgroundPath, 'SUIT');
        }

        return '';
    }

    protected getFirstLayer(): string {
        if (this.world === Worlds.Metarace) {
            return readFile(getTurtleFirstLayerPath, 'SUIT');
        }

        return '';
    }

    protected getLeftWing(): string {
        if (isInWars(this.world) || isInMetarace(this.world)) {
            return '';
        }
        if ('LEFT_WING' in this.items) {
            return getItem(this.items.LEFT_WING) ?? TURTLE_PARAMETER.leftWing[this.geneParts[5]];
        }

        return TURTLE_PARAMETER.leftWing[this.geneParts[5]];
    }

    protected getTail(): string {
        if (isInMetarace(this.world)) {
            return '';
        }
        if ('TAIL' in this.items) {
            return getItem(this.items.TAIL) ?? TURTLE_PARAMETER.tail[this.geneParts[7]];
        }

        return TURTLE_PARAMETER.tail[this.geneParts[7]];
    }

    protected getRightWing(): string {
        if (isInMetarace(this.world)) {
            return '';
        }
        if ('RIGHT_WING' in this.items) {
            return getItem(this.items.RIGHT_WING) ?? TURTLE_PARAMETER.rightWing[this.geneParts[6]];
        }

        return TURTLE_PARAMETER.rightWing[this.geneParts[6]];
    }

    protected getEyes(): string {
        return TURTLE_PARAMETER.eyes[this.geneParts[2]];
    }

    protected getBeak(): string {
        return TURTLE_PARAMETER.beak[this.geneParts[3]];
    }

    protected getEyebrows(): string {
        if ('HELMET' in this.items) {
            return '';
        }
        if ('MASK' in this.items) {
            return getItem(this.items.MASK) ?? TURTLE_PARAMETER.eyebrows[this.geneParts[1]];
        }
        return TURTLE_PARAMETER.eyebrows[this.geneParts[1]];
    }

    protected getBody(): string {
        return TURTLE_PARAMETER.body[this.geneParts[4]];
    }

    protected getHead(): string {
        return TURTLE_PARAMETER.head[this.geneParts[4]];
    }

    protected getAccessory(): string {
        if ('TOP' in this.items) {
            return getItem(this.items.TOP) ?? TURTLE_PARAMETER.body[this.geneParts[4]];
        }

        return TURTLE_PARAMETER.accessories[this.geneParts[4]];
    }

    protected getOnHead(): string {
        if ('HELMET' in this.items) {
            return getItem(this.items.HELMET) ?? TURTLE_PARAMETER.onHead[this.geneParts[0]];
        }
        if ('HEAD' in this.items) {
            return getItem(this.items.HEAD) ?? TURTLE_PARAMETER.onHead[this.geneParts[0]];
        }

        return TURTLE_PARAMETER.onHead[this.geneParts[0]];
    }

    protected getTurtleStyles(): string {
        if (this.isPerched && STYLES.includes(`${this.genotype}_PERCHED.css`)) {
            return readFile(getStylesPath, `${this.genotype}_PERCHED`);
        }
        if (this.isPerched && STYLES.includes(`${this.genotype}_ON_PERCH.css`)) {
            return readFile(getStylesPath, `${this.genotype}_ON_PERCH`);
        }

        if (STYLES.includes(`${this.genotype}.css`)) {
            return readFile(getStylesPath, this.genotype);
        }

        return unique(this.geneParts)
            .map((part) => COMMON_TURTLE_STYLE[part])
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
${this.getTurtleStyles()}
${this.beachProperties.styles}
${getStyles(WORLD[this.world]) ?? ''}`;
    }

    getBodyParts(): string {
        if (this.isPerched && JACKPOTS.includes(`${this.genotype}_PERCHED.svg`)) {
            return readFile(getCompleteTurtlePath, `${this.genotype}_PERCHED`);
        }
        if (this.isPerched && JACKPOTS.includes(`${this.genotype}_ON_PERCH.svg`)) {
            return readFile(getCompleteTurtlePath, `${this.genotype}_ON_PERCH`);
        }
        if (JACKPOTS.includes(`${this.genotype}.svg`)) {
            return readFile(getCompleteTurtlePath, this.genotype);
        }
        return this.getComputedBodyParts();
    }

    getComputedTurtle(): string {
        return `
${this.getBackground()}
${this.beachProperties.image}
${this.getBodyParts()}
${this.getFirstLayer()}
`;
    }
}

export default TurtleImageGenerator;
