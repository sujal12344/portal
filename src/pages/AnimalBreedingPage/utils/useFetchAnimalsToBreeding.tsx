import { useState } from 'react';

import { AnimalType, IAnimalsDetails } from '$shared/types/animals';
import { IDuckDetailsV2 } from '$shared/types/ducks';

import caninesService from '$/services/api/canines/instance';
import ducksService from '$/services/api/ducks';
import felinesService from '$/services/api/felines/instance';
import turtlesService from '$/services/api/turtles';

type useFetchAnimalsToBreedingProps = {
    animalsToBreeding: Array<IDuckDetailsV2 | IAnimalsDetails> | null;
    loading: boolean;
    error: unknown;
    fetchData: () => Promise<void>;
};

const useFetchAnimalsToBreeding = (
    animalType: string,
    address: string,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
): useFetchAnimalsToBreedingProps => {
    const [animalsToBreeding, setAnimalsToBreeding] = useState<Array<IDuckDetailsV2 | IAnimalsDetails> | null>(null);
    const [loading, setLoading] = useState<boolean>(false);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [error, setError] = useState<any>(null);

    const fetchData = async () => {
        setLoading(true);
        setError(null);

        try {
            let animals: Array<IDuckDetailsV2 | IAnimalsDetails> | null = null;

            if (animalType.toUpperCase() === AnimalType.DUCKS || animalType.toUpperCase().includes(AnimalType.DUCKS)) {
                animals = (await ducksService.fetchFreeDucksBreeding(address)) as IDuckDetailsV2[];
            } else if (
                animalType.toUpperCase() === AnimalType.TURTLES ||
                animalType.toUpperCase().includes(AnimalType.TURTLES)
            ) {
                const turtles = await turtlesService.getReadyAnimals(address, {
                    getOnSale: true,
                    getCanBreedStatus: true,
                    getFarmingRewards: true,
                    getAchievements: false,
                });
                animals = turtles.filter(
                    (turtle) =>
                        !turtle.onSale &&
                        !turtle.onFarming &&
                        turtle.canBreed &&
                        !turtlesService.isLastGeneration(turtle.name),
                );
            } else if (
                animalType.toUpperCase() === AnimalType.CANINES ||
                animalType.toUpperCase().includes(AnimalType.CANINES)
            ) {
                const canines = await caninesService.getReadyAnimals(address, {
                    getOnSale: true,
                    getCanBreedStatus: true,
                    getFarmingRewards: true,
                    getAchievements: false,
                });
                animals = canines.filter(
                    (canine) =>
                        !canine.onSale &&
                        !canine.onFarming &&
                        canine.canBreed &&
                        !caninesService.isLastGeneration(canine.name),
                );
            } else if (
                animalType.toUpperCase() === AnimalType.FELINES ||
                animalType.toUpperCase().includes(AnimalType.FELINES)
            ) {
                const felines = await felinesService.getReadyAnimals(address, {
                    getOnSale: true,
                    getCanBreedStatus: true,
                    getFarmingRewards: true,
                    getAchievements: false,
                });
                animals = felines.filter(
                    (feline) =>
                        !feline.onSale &&
                        !feline.onFarming &&
                        feline.canBreed &&
                        !felinesService.isLastGeneration(feline.name),
                );
            }

            setAnimalsToBreeding(animals);
        } catch (err) {
            setError(err);
        } finally {
            setLoading(false);
        }
    };

    return { animalsToBreeding, loading, error, fetchData };
};

export default useFetchAnimalsToBreeding;
