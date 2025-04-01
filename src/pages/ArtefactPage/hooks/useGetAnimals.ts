import useAuth from '$/hooks/useAuth';
import caninesService from '$/services/api/canines';
import eaglesService from '$/services/api/eagles';
import felinesService from '$/services/api/felines';
import mutantsService from '$/services/api/mutants';
import turtlesService from '$/services/api/turtles';
import { AllAnimalProps } from '$shared/types/animals';
import { useEffect, useState } from 'react';

const useGetAnimals = () => {
    const { userAddress } = useAuth();
    const [animals, setAvailableAnimals] = useState([] as Array<AllAnimalProps>);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchAnimals = async () => {
            try {
                setIsLoading(true);
                const [allCanines, allFelines, allMutants, allTurtles, allEagles] = await Promise.all([
                    caninesService.fetchUserPageCanineV2(userAddress),
                    felinesService.fetchUserPageFelinesV2(userAddress),
                    mutantsService.fetchUserPageMutantsV2(userAddress),
                    turtlesService.fetchUserPageTurtleV2(userAddress),
                    eaglesService.fetchUserPageEagleV2(userAddress),
                ]);

                setAvailableAnimals([...allCanines, ...allFelines, ...allMutants, ...allTurtles, ...allEagles]);
            } catch (err) {
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchAnimals();
    }, [userAddress]);

    return { animals, isLoading };
};

export default useGetAnimals;
