import caninesRepository from '../../repositories/canine';
import ducksRepository from '../../repositories/ducks';
import felinesRepository from '../../repositories/feline';
import flagsRepository from '../../repositories/flags';
import mutantsRepository from '../../repositories/mutants';
import turtlesRepository from '../../repositories/turtles';
import CaninesAchievementsProcessor from '../../services/achievements/CaninesAchievementsProcessor';
import DucksAchievementsProcessor from '../../services/achievements/DucksAchievementsProcessor';
import FelinesAchievementsProcessor from '../../services/achievements/FelinesAchievementsProcessor';
import MutantsAchievementsProcessor from '../../services/achievements/MutantsAchievementsProcessor';
import TurtlesAchievementsProcessor from '../../services/achievements/TurtleAchievementsProcessor';
import { blockchainCursor } from '../../services/locator';
import { fetchBlockchainHeight } from '../../services/node-services';

const ducksAchievements = DucksAchievementsProcessor.getInstance();
const turtlesAchievements = TurtlesAchievementsProcessor.getInstance();
const caninesAchievements = CaninesAchievementsProcessor.getInstance();
const felinesAchievements = FelinesAchievementsProcessor.getInstance();
const mutantsAchievements = MutantsAchievementsProcessor.getInstance();

async function processDucksAchievements(currentHeight: number) {
    console.log('=== Starting Ducks Achievements Processor ===');

    const ducks = await ducksRepository.getUntilHeight(currentHeight);

    await ducksAchievements
        .processUpdateExistingAnimals(ducks)
        .then(() => console.log('=== All ducks achievements have been given ==='));
}
async function processTurtlesAchievements(currentHeight: number) {
    console.log('=== Starting Turtles Achievements Processor ===');

    const turtles = await turtlesRepository.getUntilHeight(currentHeight);

    await turtlesAchievements
        .processUpdateExistingAnimals(turtles)
        .then(() => console.log('=== All turtles achievements have been given ==='));
}
async function processCaninesAchievements(currentHeight: number) {
    console.log('=== Starting Canines Achievements Processor ===');

    const canines = await caninesRepository.getUntilHeight(currentHeight);

    await caninesAchievements
        .processUpdateExistingAnimals(canines)
        .then(() => console.log('=== All canines achievements have been given ==='));
}
async function proccessFelinesAchievements(currentHeight: number) {
    console.log('=== Starting Felines Achievements Processor ===');

    const felines = await felinesRepository.getUntilHeight(currentHeight);

    await felinesAchievements
        .processUpdateExistingAnimals(felines)
        .then(() => console.log('=== All felines achievements have been given ==='));
}
async function proccessMutantsAchievements(currentHeight: number) {
    console.log('=== Starting Mutants Achievements Processor ===');

    const mutants = await mutantsRepository.getUntilHeight(currentHeight);

    await mutantsAchievements
        .processUpdateExistingAnimals(mutants)
        .then(() => console.log('=== All mutants achievements have been given ==='));
}
async function processAchievements() {
    console.log('=== Starting Achievements Processor ===');
    const currentHeight = await blockchainCursor.setup({
        getDefaultHeight: async () => (await fetchBlockchainHeight()) - 3,
    });
    const refetchAchievementsIsEnabled = await flagsRepository.getFlagStatus('REFETCH_ACHIEVEMENTS');

    if (refetchAchievementsIsEnabled) {
        console.log('Refetch flag is Enabled! Starting a full achievements update');
        await Promise.all([
            await ducksRepository.removeAllAchievements(),
            await turtlesRepository.removeAllAchievements(),
            await caninesRepository.removeAllAchievements(),
            await felinesRepository.removeAllAchievements(),
            await mutantsRepository.removeAllAchievements(),
            await flagsRepository.disableFlag('REFETCH_ACHIEVEMENTS'),
        ]);
    }
    await Promise.all([
        processDucksAchievements(currentHeight),
        processTurtlesAchievements(currentHeight),
        processCaninesAchievements(currentHeight),
        proccessFelinesAchievements(currentHeight),
        proccessMutantsAchievements(currentHeight),
    ]);
}

export default processAchievements;
