import { fileResolver, folderContents, readFile } from '../utils';

const JACKPOTS = folderContents('/ducks/complete');
const PERCH_PART = folderContents('/perches');

const getPerchPartPath = fileResolver(
    (type: string, fileName: 'back.svg' | 'front.svg' | 'styles.css') => `/perches/${type}/${fileName}`,
);

const getPerchPart = (type: string, fileName: 'back.svg' | 'front.svg' | 'styles.css') =>
    PERCH_PART.includes(type) && folderContents(`/perches/${type}`).includes(fileName)
        ? readFile(getPerchPartPath, type, fileName)
        : '';

class PerchImageGenerator {
    protected duckGenotype: string;

    protected perchColor: string | null;

    styles = '';

    back = '';

    front = '';

    constructor({ duckGenotype, perchColor = null }: { duckGenotype?: string; perchColor?: string | null }) {
        this.perchColor = perchColor;
        this.duckGenotype = duckGenotype ?? '';

        if (!JACKPOTS.includes(`${duckGenotype}_ON_PERCH.svg`)) {
            if (PERCH_PART.includes(duckGenotype)) {
                this.styles = getPerchPart(duckGenotype, 'styles.css');
                this.back = getPerchPart(duckGenotype, 'back.svg');
                this.front = getPerchPart(duckGenotype, 'front.svg');
            } else if (PERCH_PART.includes(perchColor)) {
                this.styles = getPerchPart(perchColor, 'styles.css');
                this.back = getPerchPart(perchColor, 'back.svg');
                this.front = getPerchPart(perchColor, 'front.svg');
            }
        }
    }
}

export default PerchImageGenerator;
