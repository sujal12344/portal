import { AnimalPrefixes } from '../../../../../cache-common/types';
import { blockchainCursor } from '../../../services/locator';
import { fetchBlockchainHeight } from '../../../services/node-services';
import { adaptAnimalRepository } from '../../../utils/adaptAnimalRepository';

async function processAnimalsAchievements(currentHeight: number, animalType?: string) {
    console.log('=== Starting Generic Animals Achievements Processor ===');
    if (!animalType || !Object.values(AnimalPrefixes).includes(animalType as AnimalPrefixes)) {
        for (const prefix of Object.values(AnimalPrefixes)) {
            const repo = adaptAnimalRepository(prefix);

            const animals = await repo.repository.getUntilHeight(currentHeight);
            await repo.achievementsProcessor.processUpdateExistingAnimals(animals);
            await repo.achievementsProcessor
                .setup({ currentHeight })
                .then(() => console.log(`=== All ${repo.animal} achievements have been given ===`));
        }
        return;
    }

    const repository = adaptAnimalRepository(animalType);

    const animals = await repository.repository.getUntilHeight(currentHeight);
    await repository.achievementsProcessor.processUpdateExistingAnimals(animals);
    await repository.achievementsProcessor
        .setup({ currentHeight })
        .then(() => console.log(`=== All ${repository.animal} achievements have been given ===`));
}

async function processAchievements(animalType?: string) {
    // accept db nfts type of each animal
    console.log('=== Starting Achievements Processor ===');
    const currentHeight = await blockchainCursor.setup({
        getDefaultHeight: async () => (await fetchBlockchainHeight()) - 3,
    });
    await processAnimalsAchievements(currentHeight, animalType);
}

export default processAchievements;
