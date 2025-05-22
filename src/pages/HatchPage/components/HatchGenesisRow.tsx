import { TFunction } from 'react-i18next';
import { useLocation } from 'react-router';
import { Dispatch, SetStateAction, useMemo } from 'react';

import { HatchingAnimalsParams } from '$shared/types/animals';

import HatchedCardPlaceholder from '$/components/Cards/HatchedCardPlaceHolder';

import st from '../HatchPage.module.scss';
import HatchingCard from './HatchingAnimalCard/HatchingCard';
import useLastBlock from '$/hooks/blockchain/useLastBlock';

type HatchGenesisRowProps = {
    hatchingAnimals: HatchingAnimalsParams[];
    setClaimedNftsId: Dispatch<SetStateAction<string>>;
    t: TFunction<'translation', undefined>;
};

const HatchGenesisRow = ({ hatchingAnimals, setClaimedNftsId, t }: HatchGenesisRowProps): JSX.Element => {
    const { pathname } = useLocation();
    const animalName = `${pathname.split('-')[1]}s`;
    const { data: lastBlock } = useLastBlock();

    const sortedAnimals = useMemo(() => {
        if (!hatchingAnimals.length || !lastBlock) {
            return [];
        }

        return [...hatchingAnimals]
            .sort((a, b) => {
                const aCanBeClaimed = a.finishHeight && lastBlock.height >= a.finishHeight;
                const bCanBeClaimed = b.finishHeight && lastBlock.height >= b.finishHeight;

                if (aCanBeClaimed && !bCanBeClaimed) return -1;
                if (!aCanBeClaimed && bCanBeClaimed) return 1;

                if (!aCanBeClaimed && !bCanBeClaimed) {
                    const aBlocksRemaining = a.finishHeight ? a.finishHeight - lastBlock.height : Infinity;
                    const bBlocksRemaining = b.finishHeight ? b.finishHeight - lastBlock.height : Infinity;
                    return bBlocksRemaining - aBlocksRemaining;
                }

                return 0;
            })
            .slice(0, 3);
    }, [hatchingAnimals, lastBlock]);

    return (
        <>
            {hatchingAnimals.length > 3 && (
                <span className={st.hatchedCardsCount}>
                    {t('hatch_animal.hatching_cards.cards_count', { quantity: hatchingAnimals.length })}
                </span>
            )}
            {hatchingAnimals.length ? (
                <div className={`${st.block} ${st.hatchedDucksList}`}>
                    {sortedAnimals.map((params) => (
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
