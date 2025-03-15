import { AnimalPrefixes } from '../../../../../cache-common/types';
import { blockchainCursor } from '../../../services/locator';
import { fetchBlockchainHeight } from '../../../services/node-services';
import { adaptAnimalRepository } from '../../../utils/adaptAnimalRepository';

async function processAnimalsAchievements(currentHeight: number, animalPrefixes?: string) {
    if (!animalPrefixes || !Object.values(AnimalPrefixes).includes(animalPrefixes as AnimalPrefixes)) {
        console.log('=== Starting Generic Animals Achievements Processor ===');
        for (const prefix of Object.values(AnimalPrefixes)) {
            const repo = adaptAnimalRepository(prefix);

            const animals = await repo.repository.getUntilHeight(currentHeight);
            console.log(`=== fetching ${repo.animal} achievements`);
            await repo.achievementsProcessor.processUpdateExistingAnimals(animals);
            await repo.achievementsProcessor
                .setup({ currentHeight })
                .then(() => console.log(`=== All ${repo.animal} achievements have been given ===`));
        }
        return;
    }

    const repository = adaptAnimalRepository(animalPrefixes as AnimalPrefixes);

    const animals = await repository.repository.getUntilHeight(currentHeight);
    await repository.achievementsProcessor.processUpdateExistingAnimals(animals);
    await repository.achievementsProcessor
        .setup({ currentHeight })
        .then(() => console.log(`=== All achievements from ${repository.animal} have been given ===`));
}

async function processAchievements(animalPrefixes?: string) {
    // accept db nfts type of each animal
    console.log('=== Starting Achievements Processor ===');
    const currentHeight = await blockchainCursor.setup({
        getDefaultHeight: async () => (await fetchBlockchainHeight()) - 3,
    });
    await processAnimalsAchievements(currentHeight, animalPrefixes);
}

export default processAchievements;
