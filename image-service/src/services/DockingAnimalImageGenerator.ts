import { fileResolver, folderContents, readFile } from '../utils';

const DOCKING_PART = folderContents('/canines/dockings');
const JACKPOTS = folderContents('/canines/complete');
const getPerchPartPath = fileResolver(
    (type: string, fileName: 'image.svg' | 'styles.css') => `/canines/dockings/${type}/${fileName}`,
);

const getPerchPart = (type: string, fileName: 'image.svg' | 'styles.css', animal: string) =>
    DOCKING_PART.includes(type) && folderContents(`/${animal}/dockings/${type}`).includes(fileName)
        ? readFile(getPerchPartPath, type, fileName)
        : '';

class DockingAnimalImageGenerator {
    protected animalGenotype: string;

    protected dockingColor: string | null;

    styles = '';

    image = '';

    animal: string;

    constructor({
        animalGenotype,
        dockingColor = null,
        animal,
    }: {
        animalGenotype?: string;
        dockingColor?: string | null;
        animal: string;
    }) {
        this.dockingColor = dockingColor;
        this.animalGenotype = animalGenotype ?? '';
        this.animal = animal;
        if (!JACKPOTS.includes(`${animalGenotype}_ON_PERCH.svg`)) {
            if (DOCKING_PART.includes(animalGenotype)) {
                this.styles = getPerchPart(animalGenotype, 'styles.css', animal);
                this.image = getPerchPart(animalGenotype, 'image.svg', animal);
            } else if (DOCKING_PART.includes(dockingColor)) {
                this.styles = getPerchPart(dockingColor, 'styles.css', animal);
                this.image = getPerchPart(dockingColor, 'image.svg', animal);
            }
        }
    }
}

export default DockingAnimalImageGenerator;
