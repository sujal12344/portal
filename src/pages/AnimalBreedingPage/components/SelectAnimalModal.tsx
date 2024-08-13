import { Modal, ModalBody, ModalHeader, Spinner } from 'reactstrap';
import { useContext, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import { CardsContainer } from '$/components/Cards';
import useAuth from '$/hooks/useAuth';

import AnimalCard from './AnimalCard';
import useFetchAnimalsToBreeding from '../utils/useFetchAnimalsToBreeding';
import { breedingContext } from '../context';

const SelectAnimalModal = ({ path }: { path: string }): JSX.Element => {
    const { t } = useTranslation();
    const { userAddress } = useAuth();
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
        animalsToBreeding,
        loading,
        fetchData: fetchAnimalsCanBreed,
    } = useFetchAnimalsToBreeding(path, userAddress);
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
        refetchAnimals();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [path]);

    return (
        <Modal isOpen={openAnimalModal} size="xl" toggle={onCloseModal}>
            <ModalHeader>
                <h3>{t(`animals.${path}`)}</h3>
            </ModalHeader>
            <ModalBody>
                <CardsContainer>
                    {!loading ? (
                        selectableAnimal?.map((animal) => (
                            <AnimalCard key={animal.assetId} animal={animal} path={path} selectAnimal={selectAnimal} />
                        ))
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
