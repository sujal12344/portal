import { useContext, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Modal, ModalBody, ModalHeader, Spinner } from 'reactstrap';

import { AnimalType } from '$shared/types/animals';
import { singularize } from '$shared/utils';

import { CardsContainer } from '$/components/Cards';
import useAuth from '$/hooks/useAuth';

import { breedingContext } from '../context';
import useFetchAnimalsToBreeding from '../utils/useFetchAnimalsToBreeding';
import AnimalModalBody from './AnimalModalBody';

const SelectAnimalModal = ({ path }: { path: string }): JSX.Element => {
    const { t } = useTranslation(['AnimalBreedingPage', 'translations'], { nsMode: 'fallback' });
    const { userAddress } = useAuth();
    const animalName = singularize(path).toUpperCase() as AnimalType;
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
    const {
        data: animalsToBreeding,
        isLoading: loading,
        refetch: fetchAnimalsCanBreed,
    } = useFetchAnimalsToBreeding(animalName, userAddress, selectedShelf, claimedNftsId);

    const selectableAnimal = animalsToBreeding?.filter(({ assetId, type }) => {
        if (animalName === AnimalType.MUTANTS) {
            return selectedShelf === 1 ? selectedSecondAnimal?.type !== type : selectedFirstAnimal?.type !== type;
        }

        return selectedShelf === 1
            ? selectedSecondAnimal?.assetId !== assetId
            : selectedFirstAnimal?.assetId !== assetId;
    });

    const onCloseModal = () => {
        setOpenAnimalModal(false);
        setBornDuckling(null);
    };

    const selectAnimal = (animal) => {
        selectedShelf === 1 ? setSelectedFirstAnimal(animal) : setSelectedSecondAnimal(animal);
        setOpenAnimalModal(false);
    };

    const refetchAnimals = () => {
        setSelectedFirstAnimal(null);
        setSelectedSecondAnimal(null);
        setBornDuckling(null);
        fetchAnimalsCanBreed();
    };

    useEffect(() => {
        fetchAnimalsCanBreed();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedShelf]);

    let headerTitle;
    switch (path) {
        case 'mutants':
            headerTitle = t(`components.select_animal_modal.mutant_title`);
            break;
        case 'eagles':
            headerTitle = t(`breeding.select_animal_modal.title_2`, {
                animalType: singularize(t(`animals.${path}`)).toLocaleLowerCase(),
            });
            break;
        default:
            headerTitle = t(`components.select_animal_modal.title`, {
                animalType: singularize(t(`animals.${path}`)).toLocaleLowerCase(),
            });
            break;
    }

    useEffect(() => {
        refetchAnimals();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [path]);

    return (
        <Modal isOpen={openAnimalModal} size="xl" toggle={onCloseModal}>
            <ModalHeader>
                <h3>{headerTitle}</h3>
            </ModalHeader>
            <ModalBody>
                <CardsContainer>
                    {!loading ? (
                        <AnimalModalBody selectableAnimal={selectableAnimal} selectAnimal={selectAnimal} />
                    ) : (
                        <h3>
                            <Spinner /> {t('common.loading')}...
                        </h3>
                    )}
                </CardsContainer>
            </ModalBody>
        </Modal>
    );
};

export default SelectAnimalModal;
