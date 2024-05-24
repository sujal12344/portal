import { fileResolver, folderContents, readFile } from '../utils';

const MUTARIUM_PART = folderContents('/mutariums');
const JACKPOTS = folderContents('/ducks/complete');
const getMutariumPartPath = fileResolver(
    (type: string, fileName: 'image.svg' | 'styles.css') => `/mutariums/${type}/${fileName}`,
);

const getMutariumPart = (type: string, fileName: 'image.svg' | 'styles.css') =>
    MUTARIUM_PART.includes(type) && folderContents(`/mutariums/${type}`).includes(fileName)
        ? readFile(getMutariumPartPath, type, fileName)
        : '';

class MutariumImageGenerator {
    protected mutantGenotype: string;

    protected mutariumColor: string | null;

    styles = '';

    image = '';

    constructor({ mutantGenotype, mutariumColor = null }: { mutantGenotype?: string; mutariumColor?: string | null }) {
        this.mutariumColor = mutariumColor;
        this.mutantGenotype = mutantGenotype ?? '';
        if (!JACKPOTS.includes(`${mutantGenotype}_ON_PERCH.svg`)) {
            if (MUTARIUM_PART.includes(mutantGenotype)) {
                this.styles = getMutariumPart(mutantGenotype, 'styles.css');
                this.image = getMutariumPart(mutantGenotype, 'image.svg');
            } else if (MUTARIUM_PART.includes(mutariumColor)) {
                this.styles = getMutariumPart(mutariumColor, 'styles.css');
                this.image = getMutariumPart(mutariumColor, 'image.svg');
            }
        }
    }
}

export default MutariumImageGenerator;
