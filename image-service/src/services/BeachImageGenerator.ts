import { fileResolver, folderContents, readFile } from '../utils';

const BEACH_PART = folderContents('/beaches');
const JACKPOTS = folderContents('/ducks/complete');
const getBeachPartPath = fileResolver(
    (type: string, fileName: 'image.svg' | 'styles.css') => `/beaches/${type}/${fileName}`,
);

const getBeachPart = (type: string, fileName: 'image.svg' | 'styles.css') =>
    BEACH_PART.includes(type) && folderContents(`/beaches/${type}`).includes(fileName)
        ? readFile(getBeachPartPath, type, fileName)
        : '';

class BeachImageGenerator {
    protected turtleGenotype: string;

    protected beachColor: string | null;

    styles = '';

    image = '';

    constructor({ turtleGenotype, beachColor = null }: { turtleGenotype?: string; beachColor?: string | null }) {
        this.beachColor = beachColor;
        this.turtleGenotype = turtleGenotype ?? '';
        if (!JACKPOTS.includes(`${turtleGenotype}_ON_PERCH.svg`)) {
            if (BEACH_PART.includes(turtleGenotype)) {
                this.styles = getBeachPart(turtleGenotype, 'styles.css');
                this.image = getBeachPart(turtleGenotype, 'image.svg');
            } else if (BEACH_PART.includes(beachColor)) {
                this.styles = getBeachPart(beachColor, 'styles.css');
                this.image = getBeachPart(beachColor, 'image.svg');
            }
        }
    }
}

export default BeachImageGenerator;
