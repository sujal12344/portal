import { unique } from '../utils/lists';

const GENERATION_POSITIONS = ['G', 'H', 'I', 'K', 'L', 'M', 'N', 'O'];

const possibleGenes = [
    'A',
    'B',
    'C',
    'D',
    'E',
    'F',
    'G',
    'H',
    'I',
    'K',
    'I',
    'P',
    'W',
    '1',
    '2',
    'M',
    'S',
    'F',
    'R',
    '3',
    '4',
    'X',
    'J',
    'L',
    'U',
    'Y',
    'N',
    'Q',
    'O',
    'V',
    'T',
    'Z',
];

export const getGenesTemplate = (name: string): string => {
    const [, genotype] = name.split('-');
    const uniqueGenes = new Set(possibleGenes);
    return [...uniqueGenes]
        .map((type) => {
            const matchResult = genotype.match(new RegExp(`${type}`, 'igm'));
            const occurrences = matchResult ? matchResult.length : 0;
            if (occurrences > 0) {
                return `${occurrences}${type}`;
            }
            return '';
        })
        .join('');
};

export const getDuckGeneration = (name: string): string => name.split('-')[2][0];

export const getDuckColor = (name: string): string => name.split('-')[2][1];

export const isDuck = ({ name }: { name: string }) => name.startsWith('DUCK-') && !name.startsWith('DUCK-MANTLE');

export const isTurtle = ({ name }: { name: string }) => name.startsWith('TRTL-');

export const isMutant = ({ name }: { name: string }) => name.startsWith('MTNT-');
export const isCanine = ({ name }: { name: string }) => name.startsWith('CANI-');

export const isFeline = ({ name }: { name: string }) => name.startsWith('FELI-');
export const isEagle = ({ name }: { name: string }) => name.startsWith('EAGL-');
export const isBull = ({ name }: { name: string }) => name.startsWith('BULL-');

export const isAnimal = ({ name }: { name: string }) =>
    ['FELI', 'CANI', 'EAGL', 'BULL'].some((type) => name.startsWith(`${type}-`));

export const isDuckling = ({ name }: { name: string }) => name.startsWith('BABY-');

export const isArtefact = ({ name }: { name: string }) => name.startsWith('ART-');

export const isJackpot = (duck: { name: string } | { generation: string }): boolean =>
    'generation' in duck ? duck.generation === 'J' : getDuckGeneration(duck.name) === 'J';

export const isGenesis = (duck: { name: string } | { generation: string }): boolean =>
    'generation' in duck ? duck.generation === 'G' : getDuckGeneration(duck.name) === 'G';

export const getHighestGeneration = (generations: string[]) =>
    GENERATION_POSITIONS[Math.max(...generations.map((g) => GENERATION_POSITIONS.indexOf(g)))];

export const getNextGeneration = (generation: string) =>
    GENERATION_POSITIONS[GENERATION_POSITIONS.indexOf(generation) + 1];

export const getGenesisGene = (duck: { name: string }): string => {
    const uniqueGenes = unique(duck.name.split('-')[1].split(''));
    if (uniqueGenes.length > 1) {
        throw new Error(`${duck.name} is not a genesis`);
    }
    return uniqueGenes[0];
};

export const haveSimilarGenes = (duck1: { name: string }, duck2: { name: string }): boolean => {
    const genotype1 = duck1.name.split('-')[1];
    const genotype2 = duck2.name.split('-')[1];
    return genotype1.split('').some((gene, ind) => genotype2[ind] === gene);
};
