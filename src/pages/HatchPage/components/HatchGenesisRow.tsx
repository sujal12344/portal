import { TFunction } from 'react-i18next';
import { useLocation } from 'react-router';
import { Dispatch, SetStateAction, useEffect, useState } from 'react';
import useLastBlock from '$/hooks/blockchain/useLastBlock';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import { authTypeSelector } from '$/store/selectors';
import { HatchingAnimalsParams, AnimalType, AnimalColorsProps } from '$shared/types/animals';
import HatchedCardPlaceholder from '$/components/Cards/HatchedCardPlaceHolder';
import st from '../HatchPage.module.scss';
import HatchingCard from './HatchingAnimalCard/HatchingCard';
import Button from '$/components/common/Button';
import { useSelector } from 'react-redux';
import { ANIMAL_PROPERTIES, ANIMAL_TYPE_BY_PREFIX } from '$shared/constants';
import { AllAnimalServices } from '$/types/animal';
import ducksService from '$/services/api/ducks';
import eaglesService from '$/services/api/eagles';
import felinesService from '$/services/api/felines';
import caninesService from '$/services/api/canines';
import mutantsService from '$/services/api/mutants';
import turtlesService from '$/services/api/turtles';
import { ANIMAL_PREFIXES } from '$shared/enums';
import { claimAllAnimals } from './HatchingAnimalCard/helpers/claimAllAnimals';

type HatchGenesisRowProps = {
    hatchingAnimals: HatchingAnimalsParams[];
    setClaimedNftsIds: Dispatch<SetStateAction<string[]>>;
    t: TFunction<'translation', undefined>;
    refetchHatchingAnimals: () => void;
};

const HatchGenesisRow = ({
    hatchingAnimals,
    setClaimedNftsIds,
    t,
    refetchHatchingAnimals,
}: HatchGenesisRowProps): JSX.Element => {
    const { pathname } = useLocation();
    const animalSegment = pathname.split('-')[1];
    const animalName = `${animalSegment}s`;
    const animalType = animalSegment?.toUpperCase();
    const animalPrefix = Object.entries(ANIMAL_TYPE_BY_PREFIX).find(([_, value]) => value === animalType)?.[0] as
        | ANIMAL_PREFIXES
        | undefined;

    const { data: lastBlock } = useLastBlock();
    const [isClaiming, setIsClaiming] = useState(false);
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const authType = useSelector(authTypeSelector);

    const animalProps = ANIMAL_PROPERTIES.find(({ animalType: type }) => type === animalType) as AnimalColorsProps;

    const animalServiceMap: { [key: string]: Exclude<AllAnimalServices, typeof mutantsService> } = {
        [AnimalType.DUCKS]: ducksService,
        [AnimalType.TURTLES]: turtlesService,
        [AnimalType.CANINES]: caninesService,
        [AnimalType.FELINES]: felinesService,
        [AnimalType.EAGLES]: eaglesService,
    };

    const animalService = animalServiceMap[animalType];

    const [hatchingAnimalsSorted, setHatchingAnimalsSorted] = useState<HatchingAnimalsParams[]>([]);
    useEffect(() => {
        setHatchingAnimalsSorted([...hatchingAnimals].sort((a, b) => a.finishHeight - b.finishHeight).slice(0, 3));
    }, [hatchingAnimals]);

    const claimableAnimalsCount =
        lastBlock?.height != null
            ? hatchingAnimals.filter((animal) => lastBlock.height >= animal.finishHeight).length
            : 0;

    return (
        <>
            {hatchingAnimals.length > 3 && (
                <span className={st.hatchedCardsCount}>
                    {t('hatch_animal.hatching_cards.cards_count', { quantity: hatchingAnimals.length })}
                </span>
            )}
            {hatchingAnimals.length ? (
                <div className={`${st.block} ${st.hatchedDucksList}`}>
                    <Button
                        disabled={claimableAnimalsCount < 2 || isClaiming}
                        onClick={() => {
                            if (
                                !animalService ||
                                !animalPrefix ||
                                typeof extraFee !== 'number' ||
                                typeof lastBlock?.height !== 'number'
                            ) {
                                return;
                            }

                            setIsClaiming(true);

                            const claimableAnimals = hatchingAnimals
                                .filter((animal) => lastBlock.height >= animal.finishHeight)
                                .slice(0, 7);

                            if (claimableAnimals.length === 0) {
                                setIsClaiming(false);
                                return;
                            }

                            claimAllAnimals({
                                animals: claimableAnimals,
                                lastBlockHeight: lastBlock.height,
                                authType,
                                extraFee,
                                animalName,
                                animalPrefix,
                                animalProps,
                                setClaimedNftsIds,
                                t,
                            })
                                .catch((error) => {
                                    console.error('Failed to claim all animals:', error);
                                })
                                .finally(() => {
                                    setIsClaiming(false);
                                    refetchHatchingAnimals();
                                });
                        }}
                    >
                        {isClaiming
                            ? t('hatch_animal.hatching_cards.claiming_animals')
                            : t('hatch_animal.hatching_cards.claim_animals')}
                    </Button>
                    {hatchingAnimalsSorted.map((params) => (
                        <HatchingCard key={params.txId} setClaimedNftsId={setClaimedNftsIds} animal={params} />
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
