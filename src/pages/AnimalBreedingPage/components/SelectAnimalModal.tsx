import { ChangeEvent, useContext, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Modal, ModalBody, ModalHeader, Spinner } from 'reactstrap';

import { ANIMAL_GENERATION_NAMES } from '$shared/constants';
import { AnimalType } from '$shared/types/animals';
import { capitalize, singularize } from '$shared/utils';

import { CardsContainer } from '$/components/Cards';
import useAuth from '$/hooks/useAuth';

import st from '../AnimalBreedingPage.module.scss';
import { breedingContext } from '../context';
import useFetchAnimalsToBreeding from '../utils/useFetchAnimalsToBreeding';
import AnimalModalBody from './AnimalModalBody';

const SelectAnimalModal = ({ path }: { path: string }): JSX.Element => {
    const { t } = useTranslation(['AnimalBreedingPage', 'translations'], { nsMode: 'fallback' });
    const { userAddress } = useAuth();
    const animalName = singularize(path).toUpperCase() as AnimalType;
    const GENERATION_FILTER_ALL = 'ALL';
    const [selectedGeneration, setSelectedGeneration] = useState<string>(GENERATION_FILTER_ALL);

    const {
        setOpenAnimalModal,
        setBornDuckling,
        openAnimalModal = false,
        selectedShelf,
        selectedFirstAnimal,
        selectedSecondAnimal,
        setSelectedFirstAnimal,
        setSelectedSecondAnimal,
        claimedNftsId,
    } = useContext(breedingContext);

    const { data: animalsToBreeding, isLoading: loading } = useFetchAnimalsToBreeding(
        animalName,
        userAddress,
        claimedNftsId,
    );

    const selectableAnimal = useMemo(() => {
        const filteredByShelf = animalsToBreeding?.filter(({ assetId, type }) => {
            if (animalName === AnimalType.MUTANTS) {
                return selectedShelf === 1 ? selectedSecondAnimal?.type !== type : selectedFirstAnimal?.type !== type;
            }

            return selectedShelf === 1
                ? selectedSecondAnimal?.assetId !== assetId
                : selectedFirstAnimal?.assetId !== assetId;
        });

        // Apply generation filter
        if (selectedGeneration === GENERATION_FILTER_ALL) {
            return filteredByShelf;
        }

        return filteredByShelf?.filter((animal) => {
            // Extract generation from animal name (e.g., "DUCK-ABCDEFGH-GY" -> "G")
            const nameParts = animal.name.split('-');
            if (nameParts.length >= 3) {
                const generation = nameParts[2][0]; // First character of the third part
                return generation === selectedGeneration;
            }
            return false;
        });
    }, [animalsToBreeding, animalName, selectedShelf, selectedFirstAnimal, selectedSecondAnimal, selectedGeneration]);

    const onCloseModal = () => {
        setOpenAnimalModal(false);
        setBornDuckling(null);
        setSelectedGeneration(GENERATION_FILTER_ALL); // Reset filter on modal close
    };

    const handleGenerationChange = (e: ChangeEvent<HTMLSelectElement>) => {
        setSelectedGeneration(e.target.value);
    };

    // Get available generations from the animals list for the dropdown
    const availableGenerations = useMemo(() => {
        const generations = new Set<string>();
        animalsToBreeding?.forEach((animal) => {
            const nameParts = animal.name.split('-');
            if (nameParts.length >= 3) {
                const generation = nameParts[2][0];
                if (ANIMAL_GENERATION_NAMES[generation]) {
                    generations.add(generation);
                }
            }
        });
        return Array.from(generations).sort((a, b) => {
            // 99 is used as fallback for unknown generations to sort them at the end
            const orderA = ANIMAL_GENERATION_NAMES[a]?.number ?? 99;
            const orderB = ANIMAL_GENERATION_NAMES[b]?.number ?? 99;
            return orderA - orderB;
        });
    }, [animalsToBreeding]);

    const selectAnimal = (animal) => {
        selectedShelf === 1 ? setSelectedFirstAnimal(animal) : setSelectedSecondAnimal(animal);
        setOpenAnimalModal(false);
    };

    let headerTitle;
    const animalType = capitalize(singularize(t(`animals.${path}`)));
    switch (path) {
        case 'mutants':
            headerTitle = t(`components.select_animal_modal.mutant_title`);
            break;
        default:
            headerTitle = t(`components.select_animal_modal.${animalType === 'eagle' ? 'title_2' : 'title'}`, {
                animalType,
            });
            break;
    }

    return (
        <Modal isOpen={openAnimalModal} size="xl" toggle={onCloseModal}>
            <ModalHeader tag="h3">{headerTitle}</ModalHeader>
            <ModalBody>
                {!loading && animalsToBreeding && animalsToBreeding.length > 0 && (
                    <div className={st.generationFilterContainer}>
                        <label htmlFor="generation-filter" className={st.filterLabel}>
                            {t('components.select_animal_modal.filter_by_generation')}:
                        </label>
                        <select
                            id="generation-filter"
                            value={selectedGeneration}
                            onChange={handleGenerationChange}
                            className={st.generationFilter}
                        >
                            <option value={GENERATION_FILTER_ALL}>
                                {t('components.select_animal_modal.all_generations')}
                            </option>
                            {availableGenerations.map((gen) => (
                                <option key={gen} value={gen}>
                                    {ANIMAL_GENERATION_NAMES[gen]?.name || gen}
                                </option>
                            ))}
                        </select>
                    </div>
                )}
                <CardsContainer>
                    {!loading ? (
                        <AnimalModalBody selectableAnimal={selectableAnimal} selectAnimal={selectAnimal} />
                    ) : (
                        // <p>Animal</p>
                        <div>
                            <Spinner />
                            <br />
                            <h3>{t('common.loading')}...</h3>
                        </div>
                    )}
                </CardsContainer>
            </ModalBody>
        </Modal>
    );
};

export default SelectAnimalModal;
