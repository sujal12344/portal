import { TFunction } from 'react-i18next';
import { useLocation } from 'react-router';
import { Dispatch, SetStateAction, useEffect, useState } from 'react';

import { HatchingAnimalsParams } from '$shared/types/animals';

import HatchedCardPlaceholder from '$/components/Cards/HatchedCardPlaceHolder';

import st from '../HatchPage.module.scss';
import HatchingCard from './HatchingAnimalCard/HatchingCard';

type HatchGenesisRowProps = {
    hatchingAnimals: HatchingAnimalsParams[];
    setClaimedNftsId: Dispatch<SetStateAction<string>>;
    t: TFunction<'translation', undefined>;
};

const HatchGenesisRow = ({ hatchingAnimals, setClaimedNftsId, t }: HatchGenesisRowProps): JSX.Element => {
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
                        <HatchingCard key={params.txId} setClaimedNftsId={setClaimedNftsId} animal={params} />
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
