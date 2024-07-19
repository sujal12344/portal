import { fileResolver, folderContents, readFile } from '../utils';

const DOCKING_PART = (animal: 'canines' | 'felines') => folderContents(`/${animal}/dockings`);
const JACKPOTS = (animal: 'canines' | 'felines') => folderContents(`/${animal}/complete`);
const getDockingPartPath = fileResolver(
    (type: string, fileName: 'image.svg' | 'styles.css') => `/canines/dockings/${type}/${fileName}`,
);

const getDockingPart = (animal: 'canines' | 'felines', type: string, fileName: 'image.svg' | 'styles.css') =>
    DOCKING_PART(animal).includes(type) && folderContents(`/${animal}/dockings/${type}`).includes(fileName)
        ? readFile(getDockingPartPath, type, fileName)
        : '';
class DockingImageGenerator {
    protected animalGenotype: string;

    protected dockingColor: string | null;

    styles = '';

    image = '';

    constructor({
        animalGenotype,
        dockingColor = null,
        animal,
    }: {
        animalGenotype?: string;
        dockingColor?: string | null;
        animal: 'canines' | 'felines';
    }) {
        this.dockingColor = dockingColor;
        this.animalGenotype = animalGenotype ?? '';
        if (!JACKPOTS(animal).includes(`${animalGenotype}_ON_PERCH.svg`)) {
            if (DOCKING_PART(animal).includes(animalGenotype)) {
                this.styles = getDockingPart(animal, animalGenotype, 'styles.css');
                this.image = getDockingPart(animal, animalGenotype, 'image.svg');
            } else if (DOCKING_PART(animal).includes(dockingColor)) {
                this.styles = getDockingPart(animal, dockingColor, 'styles.css');
                this.image = getDockingPart(animal, dockingColor, 'image.svg');
            }
        }
    }
}

export default DockingImageGenerator;
