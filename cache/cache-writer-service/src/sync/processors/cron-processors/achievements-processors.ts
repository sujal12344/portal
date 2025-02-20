import caninesRepository from '../../../repositories/canine';
import ducksRepository from '../../../repositories/ducks';
import eaglesRepository from '../../../repositories/eagles';
import felinesRepository from '../../../repositories/feline';
import mutantsRepository from '../../../repositories/mutants';
import turtlesRepository from '../../../repositories/turtles';
import CaninesAchievementsProcessor from '../../../services/achievements/CaninesAchievementsProcessor';
import DucksAchievementsProcessor from '../../../services/achievements/DucksAchievementsProcessor';
import EaglesAchievementsProcessor from '../../../services/achievements/EaglesAchievementsProcessor';
import FelinesAchievementsProcessor from '../../../services/achievements/FelinesAchievementsProcessor';
import MutantsAchievementsProcessor from '../../../services/achievements/MutantsAchievementsProcessor';
import TurtlesAchievementsProcessor from '../../../services/achievements/TurtleAchievementsProcessor';
import { blockchainCursor } from '../../../services/locator';
import { fetchBlockchainHeight } from '../../../services/node-services';

const ducksAchievements = DucksAchievementsProcessor.getInstance();
const turtlesAchievements = TurtlesAchievementsProcessor.getInstance();
const caninesAchievements = CaninesAchievementsProcessor.getInstance();
const felinesAchievements = FelinesAchievementsProcessor.getInstance();
const mutantsAchievements = MutantsAchievementsProcessor.getInstance();
const eaglesAchievements = EaglesAchievementsProcessor.getInstance();

async function processDucksAchievements(currentHeight: number) {
    console.log('=== Starting Ducks Achievements Processor ===');

    const ducks = await ducksRepository.getUntilHeight(currentHeight);

    await ducksAchievements.processUpdateExistingAnimals(ducks);
    await ducksAchievements
        .setup({ currentHeight })
        .then(() => console.log('=== All ducks achievements have been given ==='));
}
async function processTurtlesAchievements(currentHeight: number) {
    console.log('=== Starting Turtles Achievements Processor ===');

    const turtles = await turtlesRepository.getUntilHeight(currentHeight);

    await turtlesAchievements.processUpdateExistingAnimals(turtles);
    await turtlesAchievements
        .setup({ currentHeight })
        .then(() => console.log('=== All turtles achievements have been given ==='));
}
async function processCaninesAchievements(currentHeight: number) {
    console.log('=== Starting Canines Achievements Processor ===');

    const canines = await caninesRepository.getUntilHeight(currentHeight);

    await caninesAchievements.processUpdateExistingAnimals(canines);
    await caninesAchievements
        .setup({ currentHeight })
        .then(() => console.log('=== All canines achievements have been given ==='));
}
async function proccessFelinesAchievements(currentHeight: number) {
    console.log('=== Starting Felines Achievements Processor ===');

    const felines = await felinesRepository.getUntilHeight(currentHeight);

    await felinesAchievements.processUpdateExistingAnimals(felines);
    await felinesAchievements
        .setup({ currentHeight })
        .then(() => console.log('=== All felines achievements have been given ==='));
}
async function proccessMutantsAchievements(currentHeight: number) {
    console.log('=== Starting Mutants Achievements Processor ===');

    const mutants = await mutantsRepository.getUntilHeight(currentHeight);

    await mutantsAchievements.processUpdateExistingAnimals(mutants);
    await mutantsAchievements
        .setup({ currentHeight })
        .then(() => console.log('=== All mutants achievements have been given ==='));
}
async function proccessEaglesAchievements(currentHeight: number) {
    console.log('=== Starting Eagles Achievements Processor ===');

    const mutants = await eaglesRepository.getUntilHeight(currentHeight);

    await eaglesAchievements.processUpdateExistingAnimals(mutants);
    await eaglesAchievements
        .setup({ currentHeight })
        .then(() => console.log('=== All eagles achievements have been given ==='));
}

async function processAchievements(fullRefetch = false) {
    console.log('=== Starting Achievements Processor ===');

    const currentHeight = await blockchainCursor.setup({
        getDefaultHeight: async () => (await fetchBlockchainHeight()) - 3,
    });

    if (fullRefetch) {
        console.log('Full Refetch is Enabled! Starting a full achievements update');
        await Promise.all([
            ducksRepository.removeAllAchievements(),
            turtlesRepository.removeAllAchievements(),
            caninesRepository.removeAllAchievements(),
            felinesRepository.removeAllAchievements(),
            mutantsRepository.removeAllAchievements(),
        ]);
    }

    await processDucksAchievements(currentHeight);
    await processTurtlesAchievements(currentHeight);
    await processCaninesAchievements(currentHeight);
    await proccessFelinesAchievements(currentHeight);
    await proccessMutantsAchievements(currentHeight);
    await proccessEaglesAchievements(currentHeight);
}

export default processAchievements;
