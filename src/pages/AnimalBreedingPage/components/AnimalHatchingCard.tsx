import { useContext, useEffect } from 'react';

import { ILastBlockHeader } from '$shared/types';
// import { HatchingAnimalsParams } from '$shared/types/animals';

import HatchedCardPlaceholder from '$/components/Cards/HatchedCardPlaceHolder';
import useCaninePageData from '$/pages/HatchCaninePage/hooks/usePageData';
import { usePageData as useDuckPageData } from '$/pages/HatchDuckPage/hooks';
import useFelinePageData from '$/pages/HatchFelinePage/hooks/usePageData';
import { usePageData as useTurtlePageData } from '$/pages/HatchTurtlePage/hooks';

import { breedingContext, claimContext } from '../context';
import { usePageData as useMutantPageData } from '../smarties/useMutantPageData';
import HatchingBreedingAnimal from './HatchingBreedingAnimal';
import useEaglePageData from '$/pages/HatchEaglePage/hooks/usePageData';

const TagBreeding = ({ lastBlock, breeding, updatePageData, refetchBreeding, path }): JSX.Element => {
    const hasValueToShow = () => lastBlock && breeding && breeding.length > 0;

    return (
        <>
            {hasValueToShow() ? (
                breeding
                    .slice(0, 3)
                    .map((params) => (
                        <HatchingBreedingAnimal
                            key={params.txId}
                            animal={params}
                            updatePageData={updatePageData}
                            lastBlock={lastBlock as ILastBlockHeader}
                            animalType={path}
                            refetch={refetchBreeding}
                        />
                    ))
            ) : (
                <HatchedCardPlaceholder animalType={path} />
            )}
        </>
    );
};

const DuckHatchingCard = ({ path, onRefetch }: { path: string; onRefetch: boolean }): JSX.Element => {
    const { setUpdatePageData } = useContext(claimContext);
    const {
        breedingDucks = [],
        lastBlock: duckLastBlock,
        updatePageData: ducksUpdatePageData,
        refetchBreeding,
    } = useDuckPageData();

    useEffect(() => {
        setUpdatePageData(ducksUpdatePageData);
        (async () => {
            refetchBreeding();
        })(); // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [onRefetch]);

    return (
        <TagBreeding
            breeding={breedingDucks}
            lastBlock={duckLastBlock}
            updatePageData={ducksUpdatePageData}
            path={path}
            refetchBreeding={refetchBreeding}
        />
    );
};

const TurtleHatchingCard = ({ path, onRefetch }: { path: string; onRefetch: boolean }): JSX.Element => {
    const { setUpdatePageData } = useContext(claimContext);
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
        setUpdatePageData(turtlesUpdatePageData);
        (async () => {
            refetchBreeding();
        })(); // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [onRefetch]);

    return (
        <TagBreeding
            breeding={newBreedingTurtles}
            lastBlock={turtleLastBlock}
            updatePageData={turtlesUpdatePageData}
            path={path}
            refetchBreeding={refetchBreeding}
        />
    );
};
const CanineHatchingCard = ({ path, onRefetch }: { path: string; onRefetch: boolean }): JSX.Element => {
    const { setUpdatePageData } = useContext(claimContext);
    const {
        breedingCanines = [],
        lastBlock: canineLastBlock,
        updatePageData: caninesUpdatePageData,
        refetchBreeding,
    } = useCaninePageData();

    useEffect(() => {
        setUpdatePageData(caninesUpdatePageData);
        (async () => {
            refetchBreeding();
        })();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [onRefetch]);

    return (
        <TagBreeding
            breeding={breedingCanines}
            lastBlock={canineLastBlock}
            updatePageData={caninesUpdatePageData}
            path={path}
            refetchBreeding={refetchBreeding}
        />
    );
};
const FelineHatchingCard = ({ path, onRefetch }: { path: string; onRefetch: boolean }): JSX.Element => {
    const { setUpdatePageData } = useContext(claimContext);
    const {
        breedingFelines = [],
        lastBlock: felineLastBlock,
        updatePageData: felinesUpdatePageData,
        refetchBreeding,
    } = useFelinePageData();

    useEffect(() => {
        setUpdatePageData(felinesUpdatePageData);
        (async () => {
            refetchBreeding();
        })();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [onRefetch]);

    return (
        <TagBreeding
            breeding={breedingFelines}
            lastBlock={felineLastBlock}
            updatePageData={felinesUpdatePageData}
            path={path}
            refetchBreeding={refetchBreeding}
        />
    );
};

const EagleHatchingCard = ({ path, onRefetch }: { path: string; onRefetch: boolean }): JSX.Element => {
    const { setUpdatePageData } = useContext(claimContext);
    const {
        breedingEagles = [],
        lastBlock: eagleLastBlock,
        updatePageData: felinesUpdatePageData,
        refetchBreeding,
    } = useEaglePageData();

    useEffect(() => {
        setUpdatePageData(felinesUpdatePageData);
        (async () => {
            refetchBreeding();
        })();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [onRefetch]);

    return (
        <TagBreeding
            breeding={breedingEagles}
            lastBlock={eagleLastBlock}
            updatePageData={felinesUpdatePageData}
            path={path}
            refetchBreeding={refetchBreeding}
        />
    );
};

const MutantHatchingCard = ({ path, onRefetch }: { path: string; onRefetch: boolean }): JSX.Element => {
    const {
        breedingMutants = [],
        lastBlock: mutantLastBlock,
        updatePageData: mutantsUpdatePageData,
        refetchBreeding,
    } = useMutantPageData();

    useEffect(() => {
        (async () => {
            refetchBreeding();
        })();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [onRefetch]);

    return (
        <TagBreeding
            breeding={breedingMutants}
            lastBlock={mutantLastBlock}
            updatePageData={mutantsUpdatePageData}
            path={path}
            refetchBreeding={refetchBreeding}
        />
    );
};

const AnimalHatchingCard = ({ path }: { path: string }): JSX.Element | null => {
    const { refetchBreedingCards } = useContext(breedingContext);

    const cardByType = {
        ducks: <DuckHatchingCard path={path} onRefetch={refetchBreedingCards} />,
        turtles: <TurtleHatchingCard path={path} onRefetch={refetchBreedingCards} />,
        canines: <CanineHatchingCard path={path} onRefetch={refetchBreedingCards} />,
        felines: <FelineHatchingCard path={path} onRefetch={refetchBreedingCards} />,
        mutants: <MutantHatchingCard path={path} onRefetch={refetchBreedingCards} />,
        eagles: <EagleHatchingCard path={path} onRefetch={refetchBreedingCards} />,
    };
    return cardByType[path];
};

export default AnimalHatchingCard;
