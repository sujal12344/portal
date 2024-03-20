import type { DuckConnections } from '$shared/types';
import { Worlds } from '$shared/enums';
import { unique } from '$shared/utils';

import type { BeachProperties } from '../types';
import { WORLD } from './imageGenerator/constants';
import { COMMON_TURTLE_STYLE, TURTLE_PARAMETER } from './imageGenerator/constantsTurtle';
import { COMMON_DUCK_STYLE, DUCK_PARAMETER } from './imageGenerator/constants';
import { fileResolver, folderContents, isInMetarace, isInWars, readFile } from '../utils';

const STYLES = folderContents('/styles');
const ITEMS = folderContents('/items');

const getItemPath = fileResolver((name: string) => `/items/${name}.svg`);

const getStylesPath = fileResolver((name: string) => `/styles/${name}.css`);

const getStyles = (name: string): string | undefined =>
    STYLES.includes(`${name}.css`) ? readFile(getStylesPath, name) : undefined;
const getItem = (name: string): string | undefined =>
    ITEMS.includes(`${name}.svg`) ? readFile(getItemPath, name) : undefined;

class MutantImageGenerator {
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
        return '';
    }

    protected getFirstLayer(): string {
        return '';
    }

    protected getLeftWing(): string {
        const gene = this.geneParts[5];
        if (this.isLowerCase(gene)) {
            return DUCK_PARAMETER.leftWing[gene.toUpperCase()];
        }
        return TURTLE_PARAMETER.leftWing[gene];
    }

    protected getTail(): string {
        const gene = this.geneParts[7];
        if (this.isLowerCase(gene)) {
            return DUCK_PARAMETER.tail[gene.toUpperCase()];
        }
        return TURTLE_PARAMETER.tail[gene];
    }

    protected getRightWing(): string {
        const gene = this.geneParts[6];
        if (this.isLowerCase(gene)) {
            return DUCK_PARAMETER.rightWing[gene.toUpperCase()];
        }
        return TURTLE_PARAMETER.rightWing[gene];
    }

    protected getEyes(): string {
        const gene = this.geneParts[2];
        if (this.isLowerCase(gene)) {
            return DUCK_PARAMETER.eyes[gene.toUpperCase()];
        }
        return TURTLE_PARAMETER.eyes[gene];
    }

    protected getBeak(): string {
        const gene = this.geneParts[3];
        if (this.isLowerCase(gene)) {
            return DUCK_PARAMETER.beak[gene.toUpperCase()];
        }
        return TURTLE_PARAMETER.beak[gene];
    }

    protected getEyebrows(): string {
        const gene = this.geneParts[1];
        if (this.isLowerCase(gene)) {
            return DUCK_PARAMETER.eyebrows[gene.toUpperCase()];
        }
        return TURTLE_PARAMETER.eyebrows[gene];
    }

    protected getBody(): string {
        const gene = this.geneParts[4];
        if (this.isLowerCase(gene)) {
            return DUCK_PARAMETER.body[gene.toUpperCase()];
        }
        return TURTLE_PARAMETER.body[gene];
    }

    protected getHead(): string {
        const gene = this.geneParts[4];
        if (this.isLowerCase(gene)) {
            return DUCK_PARAMETER.head[gene.toUpperCase()];
        }
        return TURTLE_PARAMETER.head[gene];
    }

    protected getAccessory(): string {
        const gene = this.geneParts[4];
        if (this.isLowerCase(gene)) {
            return DUCK_PARAMETER.accessories[gene.toUpperCase()];
        }
        return TURTLE_PARAMETER.accessories[gene];
    }

    protected getOnHead(): string {
        const gene = this.geneParts[0];
        if (this.isLowerCase(gene)) {
            return DUCK_PARAMETER.onHead[gene.toUpperCase()];
        }
        return TURTLE_PARAMETER.onHead[gene];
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
            .map((part) => (this.isLowerCase(part) ? COMMON_DUCK_STYLE[part.toUpperCase()] : COMMON_TURTLE_STYLE[part]))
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

    isLowerCase(str: string): boolean {
        return str === str.toLowerCase() && str !== str.toUpperCase();
    }
}

export default MutantImageGenerator;
