import { useContext, useEffect } from 'react';

import { ILastBlockHeader } from '$shared/types';

import useCaninePageData from '$/pages/HatchCaninePage/hooks/usePageData';
import useFelinePageData from '$/pages/HatchFelinePage/hooks/usePageData';
import { usePageData as useTurtlePageData } from '$/pages/HatchTurtlePage/hooks';

import HatchingBreedingAnimal from './HatchingBreedingAnimal';
import { breedingContext } from '../context';

const TurtleHatchingCard = ({ path, onRefetch }: { path: string; onRefetch: boolean }): JSX.Element => {
    const {
        breedingTurtles = [],
        lastBlock: turtleLastBlock,
        updatePageData: turtlesUpdatePageData,
        refetchBreeding,
    } = useTurtlePageData();

    const newBreedingTurtles = breedingTurtles.map(({ turtleId, ...rest }) => ({
        ...rest,
        animalId: turtleId,
    }));

    useEffect(() => {
        (async () => {
            refetchBreeding();
        })();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [onRefetch]);

    return (
        <>
            {turtleLastBlock &&
                newBreedingTurtles &&
                newBreedingTurtles
                    .slice(0, 3)
                    .map((params) => (
                        <HatchingBreedingAnimal
                            key={params.txId}
                            animal={params}
                            updatePageData={turtlesUpdatePageData}
                            lastBlock={turtleLastBlock as ILastBlockHeader}
                            animalType={path}
                            refetch={refetchBreeding}
                        />
                    ))}
        </>
    );
};
const CanineHatchingCard = ({ path, onRefetch }: { path: string; onRefetch: boolean }): JSX.Element => {
    const {
        breedingCanines = [],
        lastBlock: canineLastBlock,
        updatePageData: caninesUpdatePageData,
        refetchBreeding,
    } = useCaninePageData();

    useEffect(() => {
        (async () => {
            refetchBreeding();
        })();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [onRefetch]);

    return (
        <>
            {canineLastBlock &&
                breedingCanines &&
                breedingCanines
                    .slice(0, 3)
                    .map((params) => (
                        <HatchingBreedingAnimal
                            key={params.txId}
                            animal={params}
                            updatePageData={caninesUpdatePageData}
                            lastBlock={canineLastBlock}
                            animalType={path}
                            refetch={refetchBreeding}
                        />
                    ))}
        </>
    );
};
const FelineHatchingCard = ({ path, onRefetch }: { path: string; onRefetch: boolean }): JSX.Element => {
    const {
        breedingFelines = [],
        lastBlock: felineLastBlock,
        updatePageData: felinesUpdatePageData,
        refetchBreeding,
    } = useFelinePageData();

    useEffect(() => {
        (async () => {
            refetchBreeding();
        })();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [onRefetch]);

    return (
        <>
            {felineLastBlock &&
                breedingFelines &&
                breedingFelines
                    .slice(0, 3)
                    .map((params) => (
                        <HatchingBreedingAnimal
                            key={params.txId}
                            animal={params}
                            updatePageData={felinesUpdatePageData}
                            lastBlock={felineLastBlock}
                            animalType={path}
                            refetch={refetchBreeding}
                        />
                    ))}
        </>
    );
};

const AnimalHatchingCard = ({ path }: { path: string }): JSX.Element | null => {
    const { refetchBreedingCards } = useContext(breedingContext);
    switch (true) {
        case path === 'turtles':
            return <TurtleHatchingCard path={path} onRefetch={refetchBreedingCards} />;
        case path === 'canines':
            return <CanineHatchingCard path={path} onRefetch={refetchBreedingCards} />;
        case path === 'felines':
            return <FelineHatchingCard path={path} onRefetch={refetchBreedingCards} />;
        default:
            return null;
    }
};

export default AnimalHatchingCard;
