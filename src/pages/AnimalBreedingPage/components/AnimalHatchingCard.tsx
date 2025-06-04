import { useContext, useEffect, useState } from 'react';

import HatchedCardPlaceholder from '$/components/Cards/HatchedCardPlaceHolder';

import { breedingContext } from '../context';
import HatchingBreedingAnimal from './HatchingBreedingAnimal';
import useAnimalHatchBreedingData from '../../../hooks/animals/useAnimalHatchBreedingData';
import { AnimalType } from '$shared/types/animals';
import { singularize } from '$shared/utils';

const AnimalHatchingCard = ({ path }: { path: string }): JSX.Element | null => {
    const { claimedNftsId, setClaimedNftsId } = useContext(breedingContext);
    const [claimedPreviousId, setClaimedPreviousId] = useState<string[]>([]);
    const animalType = singularize(path).toUpperCase() as AnimalType;
    const { data: breedingData, isFetched } = useAnimalHatchBreedingData(animalType, 'breeding', {
        claimedNftsId,
        claimedPreviousId,
    });

    useEffect(() => {
        if (isFetched) {
            setClaimedPreviousId(claimedNftsId);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isFetched, breedingData]);

    if (!breedingData) return null;

    return (
        <>
            {breedingData.length > 0 ? (
                breedingData
                    .sort((a, b) => a.finishHeight - b.finishHeight)
                    .slice(0, 3)
                    .map((params) => (
                        <HatchingBreedingAnimal
                            key={params.txId}
                            animal={params}
                            animalType={path}
                            setClaimedNftsId={setClaimedNftsId}
                        />
                    ))
            ) : (
                <HatchedCardPlaceholder animalType={path} />
            )}
        </>
    );
};

export default AnimalHatchingCard;
