import type { DuckConnections } from '$shared/types';

import type { MutariumProperties, StakingItemProperties } from '../types';
import { COMMON_TURTLE_STYLE, TURTLE_PARAMETER } from './imageGenerator/constantsTurtle';
import { COMMON_DUCK_STYLE, DUCK_PARAMETER } from './imageGenerator/constants';
import { fileResolver, folderContents, readFile } from '../utils';
import { CANINE_PARAMETER, COMMON_CANINE_STYLE } from './imageGenerator/constantsCanine';
import { COMMON_FELINE_STYLE, FELINE_PARAMETER } from './imageGenerator/constantsFeline';
import { COMMON_EAGLE_STYLE, EAGLE_PARAMETER } from './imageGenerator/constantsEagle';
import { COMMON_BULL_STYLE, BULL_PARAMETER } from './imageGenerator/constantsBull';

enum GeneClass {
    D = 'D',
    T = 'T',
    C = 'C',
    F = 'F',
    E = 'E',
    B = 'B',
}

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

    protected mutariumColor?: string;

    protected mutariumProperties?: MutariumProperties;

    protected druck?: string;

    protected items?: DuckConnections;

    protected grayscale?: boolean;

    protected countStyle: number;

    protected classStyle: string;

    constructor(
        genotype: string,
        options: {
            mutariumColor?: string;
            mutariumProperties?: StakingItemProperties;
            druck?: string;
            items?: DuckConnections;
            grayscale?: boolean;
        } = {},
    ) {
        const druck = options.druck ?? '1';
        this.countStyle = 0;
        this.classStyle = '';
        this.genotype = genotype;
        this.geneParts = genotype.split('').map((gene, index) => {
            if (gene === 'I') {
                return genotype[index - 1] === 'D' ? `I_${druck}` : gene;
            }
            return gene;
        });
        this.isPerched = !!options.mutariumColor;
        this.mutariumColor = options.mutariumColor ?? null;
        this.mutariumProperties = options.mutariumProperties as MutariumProperties;
        this.druck = druck;
        this.items = options.items ?? {};
        this.grayscale = options.grayscale;
    }

    protected selectGeneParameter(geneClass: GeneClass) {
        switch (geneClass) {
            case GeneClass.D:
                return DUCK_PARAMETER;
            case GeneClass.T:
                return TURTLE_PARAMETER;
            case GeneClass.C:
                return CANINE_PARAMETER;
            case GeneClass.F:
                return FELINE_PARAMETER;
            case GeneClass.E:
                return EAGLE_PARAMETER;
            case GeneClass.B:
                return BULL_PARAMETER;
        }
    }

    protected getBackground(): string {
        return '';
    }

    protected getFirstLayer(): string {
        return '';
    }

    protected getLeftWing(): string {
        const geneClass = this.geneParts[10] as GeneClass;
        const gene = this.geneParts[11];
        return this.selectGeneParameter(geneClass).leftWing[gene.toUpperCase()];
    }

    protected getTail(): string {
        const geneClass = this.geneParts[14] as GeneClass;
        const gene = this.geneParts[15];
        return this.selectGeneParameter(geneClass).tail[gene.toUpperCase()];
    }

    protected getRightWing(): string {
        const geneClass = this.geneParts[12] as GeneClass;
        const gene = this.geneParts[13];
        return this.selectGeneParameter(geneClass).rightWing[gene.toUpperCase()];
    }

    protected getEyes(): string {
        const geneClass = this.geneParts[4] as GeneClass;
        const gene = this.geneParts[5];
        return this.selectGeneParameter(geneClass).eyes[gene.toUpperCase()];
    }

    protected getBeak(): string {
        const geneClass = this.geneParts[6] as GeneClass;
        const gene = this.geneParts[7];
        return this.selectGeneParameter(geneClass).beak[gene.toUpperCase()];
    }

    protected getEyebrows(): string {
        const geneClass = this.geneParts[2] as GeneClass;
        const gene = this.geneParts[3];
        return this.selectGeneParameter(geneClass).eyebrows[gene.toUpperCase()];
    }

    protected getBody(): string {
        const geneClass = this.geneParts[8] as GeneClass;
        const gene = this.geneParts[9];
        return this.selectGeneParameter(geneClass).body[gene.toUpperCase()];
    }

    protected getHead(): string {
        const geneClass = this.geneParts[8] as GeneClass;
        const gene = this.geneParts[9];
        return this.selectGeneParameter(geneClass).head[gene.toUpperCase()];
    }

    protected getAccessory(): string {
        const geneClass = this.geneParts[8] as GeneClass;
        const gene = this.geneParts[9];
        return this.selectGeneParameter(geneClass).accessories[gene.toUpperCase()];
    }

    protected getOnHead(): string {
        const geneClass = this.geneParts[0] as GeneClass;
        const gene = this.geneParts[1];
        return this.selectGeneParameter(geneClass).onHead[gene.toUpperCase()];
    }

    protected getMutantStyles(): string {
        const geneStylesMap = {
            [GeneClass.D]: COMMON_DUCK_STYLE,
            [GeneClass.T]: COMMON_TURTLE_STYLE,
            [GeneClass.C]: COMMON_CANINE_STYLE,
            [GeneClass.F]: COMMON_FELINE_STYLE,
            [GeneClass.E]: COMMON_EAGLE_STYLE,
            [GeneClass.B]: COMMON_BULL_STYLE,
        };

        const getPairStyles = (geneParts, index) => {
            const geneClass = geneParts[index];
            const gene = geneParts[index + 1]?.toUpperCase();

            if (!gene) {
                console.warn(`Undefined gene at index ${index + 1}`);
                return [];
            }

            const styleMap = geneStylesMap[geneClass] || geneStylesMap['T'];
            return styleMap[gene] || [];
        };
        let styles = [];

        for (let i = 0; i < this.geneParts.length; i += 2) {
            styles = styles.concat(getPairStyles(this.geneParts, i));
        }

        styles = styles.concat(Object.values(this.items).map(getStyles));

        const result = styles.join('\n');

        return result;
    }

    getComputedBodyParts(): string {
        const hasBackItem = this.items.BACK || this.items.TAIL;
        const hasLeftWing = this.items.LEFT_WING;
        const hasRightWing = this.items.RIGHT_WING;
        const hasHead = this.items.HEAD || this.items.HELMET;
        const hasTop = this.items.TOP;
        return `
            ${getItem(this.items.TAIL) ?? ''}
            ${hasBackItem ? '' : this.getTail()}
            ${hasLeftWing ? '' : this.getLeftWing()}   
            ${getItem(this.items.LEFT_WING) ?? ''}
            ${this.getBody()}
            ${this.getHead()}
            ${getItem(this.items.TOP) ?? ''}
            ${hasTop ? '' : this.getAccessory()}
            ${getItem(this.items.BACK) ?? ''}
            ${this.getEyes()}
            ${getItem(this.items.ACCESSORY) ?? ''}
            ${this.getBeak()}
            ${hasHead ? '' : this.getOnHead()}
            ${hasRightWing ? '' : this.getRightWing()}
            ${this.getEyebrows()}
            ${getItem(this.items.RIGHT_WING) ?? ''}
            ${getItem(this.items.HEAD) ?? ''}
            ${getItem(this.items.HELMET) ?? ''}
            ${getItem(this.items.MASK) ?? ''}
            ${getItem(this.items.PET) ?? ''}
        `;
    }

    getComputedStyles(): string {
        return `
            ${this.getMutantStyles()}
            ${this.mutariumProperties.styles}
        `;
    }

    getBodyParts(): string {
        return this.getComputedBodyParts();
    }

    getComputedMutant(): string {
        return `
            ${this.getBackground()}
            ${this.mutariumProperties.image}
            ${this.getBodyParts()}
            ${this.getFirstLayer()}
        `;
    }

    isLowerCase(str: string): boolean {
        return str === str.toLowerCase() && str !== str.toUpperCase();
    }
}

export default MutantImageGenerator;
