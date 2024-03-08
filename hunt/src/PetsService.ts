import wearableContractDataStorage from './contracts-storages/wearable';
import ducksStorage from './local-storages/ducks';

export class PetsService {
    async getPetsBonusses(address: string) {
        const userDucks = await ducksStorage.getOwnedByUser(address);
        const petResponse = await Promise.all(
            userDucks.map(function (d) {
                return wearableContractDataStorage.getDuckABonusFromPets(d.assetId);
            }),
        );

        const pets = petResponse.filter(({ pet }) => pet);
        const bonusses = await wearableContractDataStorage.getTotalBonusFromPets(userDucks);
        return { pets, bonusses };
    }
}

export default new PetsService();
