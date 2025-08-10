import { useContext, useEffect, useState } from 'react';
import HatchedCardPlaceholder from '$/components/Cards/HatchedCardPlaceHolder';
import { breedingContext } from '../context';
import HatchingBreedingAnimal from './HatchingBreedingAnimal';
import useAnimalHatchBreedingData from '../../../hooks/animals/useAnimalHatchBreedingData';
import { AnimalType, HatchingParams } from '$shared/types/animals';
import { singularize } from '$shared/utils';

interface AnimalHatchingCardProps {
    path: string;
}

const AnimalHatchingCard = ({ path }: AnimalHatchingCardProps): JSX.Element | null => {
    const { claimedNftsId, setClaimedNftsId } = useContext(breedingContext);
    const [claimedPreviousId, setClaimedPreviousId] = useState<string[]>([]);

    const animalType = singularize(path).toUpperCase() as AnimalType;
    const { data: breedingData = [], isFetched } = useAnimalHatchBreedingData(animalType, 'breeding', {
        claimedNftsId,
        claimedPreviousId,
    }) as { data: HatchingParams[]; isFetched: boolean };

    useEffect(() => {
        if (isFetched) {
            setClaimedPreviousId(claimedNftsId);
        }
    }, [isFetched, claimedNftsId, setClaimedPreviousId]);

    const sortedBreedingData = [...(Array.isArray(breedingData) ? breedingData : [])].sort(
        (a, b) => (a.finishHeight || 0) - (b.finishHeight || 0),
    );

    if (!isFetched) {
        return null;
    }

    return (
        <>
            {sortedBreedingData.length > 0 ? (
                sortedBreedingData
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
