import { useState } from 'react';

import { AnimalType, IAnimalDetailsV2 } from '$shared/types/animals';
import { IDuckDetailsV2 } from '$shared/types/ducks';
import { ITurtleDetailsV2 } from '$shared/types/turtles';

import caninesService from '$/services/api/canines/instance';
import ducksService from '$/services/api/ducks';
import felinesService from '$/services/api/felines/instance';
import turtlesService from '$/services/api/turtles';

type useFetchAnimalsToBreedingProps = {
    animalsToBreeding: Array<IDuckDetailsV2 | ITurtleDetailsV2 | IAnimalDetailsV2> | null;
    loading: boolean;
    error: unknown;
    fetchData: () => Promise<void>;
};

const useFetchAnimalsToBreeding = (
    animalType: AnimalType,
    address: string,
    shelf: number | undefined,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
): useFetchAnimalsToBreedingProps => {
    const [animalsToBreeding, setAnimalsToBreeding] = useState<Array<
        IDuckDetailsV2 | ITurtleDetailsV2 | IAnimalDetailsV2
    > | null>(null);
    const [loading, setLoading] = useState<boolean>(false);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [error, setError] = useState<any>(null);

    const fetchData = async () => {
        setLoading(true);
        setError(null);

        try {
            let animals: Array<IDuckDetailsV2 | ITurtleDetailsV2 | IAnimalDetailsV2> | null = null;

            if (animalType === AnimalType.DUCKS) {
                animals = (await ducksService.fetchFreeDucksBreeding(address)) as IDuckDetailsV2[];
            } else if (animalType === AnimalType.TURTLES) {
                animals = (await turtlesService.fetchFreeTurtlesBreeding(address)) as ITurtleDetailsV2[];
            } else if (animalType === AnimalType.CANINES) {
                animals = (await caninesService.fetchFreeAnimalsBreeding(address)) as IAnimalDetailsV2[];
            } else if (animalType === AnimalType.FELINES) {
                animals = (await felinesService.fetchFreeAnimalsBreeding(address)) as IAnimalDetailsV2[];
            } else if (animalType === AnimalType.MUTANTS) {
                if (shelf === 1) {
                    animals = await ducksService.fetchFreeDucksBreeding(address, true);
                } else if (shelf === 2) {
                    animals = await turtlesService.fetchFreeTurtlesBreeding(address, true);
                }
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
