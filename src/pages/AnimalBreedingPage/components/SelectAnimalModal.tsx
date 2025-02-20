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
    const { t } = useTranslation();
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
    } = useContext(breedingContext);
    const {
        data: animalsToBreeding,
        isLoading: loading,
        refetch: fetchAnimalsCanBreed,
    } = useFetchAnimalsToBreeding(animalName, userAddress, selectedShelf);

    const selectableAnimal = animalsToBreeding?.filter(({ assetId }) =>
        selectedShelf === 1 ? selectedSecondAnimal?.assetId !== assetId : selectedFirstAnimal?.assetId !== assetId,
    );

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
            headerTitle =
                selectedShelf === 1
                    ? t(`animals.${AnimalType.DUCKS.toLowerCase()}s`)
                    : t(`animals.${AnimalType.TURTLES.toLowerCase()}s`);
            break;
        default:
            headerTitle = t(`animals.${path}`);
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
                        <AnimalModalBody
                            selectableAnimal={selectableAnimal}
                            path={path}
                            selectAnimal={selectAnimal}
                            selectedShelf={selectedShelf}
                        />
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
