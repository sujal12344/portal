import wearableContractDataStorage from './contracts-storages/wearable';
import ducksStorage from './local-storages/ducks';
import { IPetBonus } from './types/pet';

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

    async getPetsInHunt(address: string): Promise<IPetBonus[]> {
        const userDucks = await ducksStorage.getOwnedByUser(address);
        const petResponse = await Promise.all(
            userDucks.map(function (d) {
                return wearableContractDataStorage.getDuckABonusFromPets(d.assetId);
            }),
        );

        const pets = petResponse.filter(({ pet }) => pet);
        return pets;
    }
}

export default new PetsService();
