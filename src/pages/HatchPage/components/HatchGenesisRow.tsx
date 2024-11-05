import { TFunction } from 'react-i18next';
import { useLocation } from 'react-router';
import { useEffect, useState } from 'react';

import { HatchingDuckParams, HatchingTurtlesParams } from '$shared/types';
import { HatchingAnimalsParams } from '$shared/types/animals';

import HatchedCardPlaceholder from '$/components/Cards/HatchedCardPlaceHolder';

import st from '../HatchPage.module.scss';

type HatchingElementProps = {
    updatePageData: () => void;
    lastBlock: object | null;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    [key: string]: any;
    duck?;
    turtle?;
};

type HatchGenesisRowProps = {
    hatchingAnimals: Array<HatchingDuckParams | HatchingTurtlesParams | HatchingAnimalsParams>;
    HatchingElement: (props: HatchingElementProps) => JSX.Element;
    updatePageData: () => void;
    lastBlock: object | null;
    t: TFunction<'translation', undefined>;
};

const HatchGenesisRow = ({
    hatchingAnimals,
    HatchingElement,
    updatePageData,
    lastBlock,
    t,
}: HatchGenesisRowProps): JSX.Element => {
    const { pathname } = useLocation();
    const animalName = `${pathname.split('-')[1]}s`;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [hatchingAnimalsSorted, setHatchingAnimalsSorted] = useState([]) as any[];

    useEffect(() => {
        setHatchingAnimalsSorted(hatchingAnimals.reverse().slice(0, 3));
    }, [hatchingAnimals]);
    // const hatchingAnimalsSorted = hatchingAnimals.reverse().slice(0, 3);
    return (
        <>
            {hatchingAnimals.length > 3 && (
                <span className={st.hatchedCardsCount}>
                    {t('hatch_animal.hatching_cards.cards_count', { quantity: hatchingAnimals.length })}
                </span>
            )}
            {hatchingAnimals.length ? (
                <div className={`${st.block} ${st.hatchedDucksList}`}>
                    {hatchingAnimalsSorted.map((params) => (
                        <HatchingElement
                            key={params.txId}
                            updatePageData={updatePageData}
                            lastBlock={lastBlock}
                            duck={params}
                            turtle={params}
                            animal={params}
                        />
                    ))}
                </div>
            ) : (
                <div className={st.block}>
                    <HatchedCardPlaceholder animalType={animalName} />
                </div>
            )}
        </>
    );
};

export default HatchGenesisRow;
