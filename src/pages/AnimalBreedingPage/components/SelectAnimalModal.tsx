import { useContext } from 'react';
import { useTranslation } from 'react-i18next';
import { Modal, ModalBody, ModalHeader, Spinner } from 'reactstrap';

import { AnimalType } from '$shared/types/animals';
import { capitalize, singularize } from '$shared/utils';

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

    const { data: animalsToBreeding, isLoading: loading } = useFetchAnimalsToBreeding(
        animalName,
        userAddress,
        claimedNftsId,
    );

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
