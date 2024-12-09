import { Modal, ModalBody, ModalHeader } from 'reactstrap';
import { useTranslation } from 'react-i18next';
import { Dispatch, SetStateAction } from 'react';

import { IDuckDetailsV2 } from '$shared/types/ducks';

import DuckSelectItem from '../DuckSelectItem/duckSelectItem';
import st from './ItemIsDuckModal.module.scss';

type ItemIsDuckModalProps = {
    duckArray: IDuckDetailsV2[];
    isOpen: boolean;
    closeModal: () => void;
    selectedDucks: IDuckDetailsV2[];
    setSelectedDucks: Dispatch<SetStateAction<IDuckDetailsV2[]>>;
    genValue: number;
    sumDucksGeneration: number;
};

const ItemIsDuckModal = ({
    duckArray,
    isOpen,
    closeModal,
    selectedDucks,
    setSelectedDucks,
    genValue,
    sumDucksGeneration,
}: ItemIsDuckModalProps): JSX.Element => {
    const { t } = useTranslation();
    const handleDucks = (item: IDuckDetailsV2) => {
        const findDuck = selectedDucks.find((duck) => item.assetId === duck.assetId);
        if (findDuck) {
            const filteredArr = selectedDucks.filter((duck) => duck.assetId !== item.assetId);

            setSelectedDucks(filteredArr);
            return;
        }

        setSelectedDucks((prev) => [...prev, item]);
    };

    return (
        <Modal isOpen={isOpen} toggle={closeModal} className={st.selectDuckModal}>
            <ModalHeader>
                <h3>{t('item_crafting.select_duck')}</h3>
            </ModalHeader>
            <span>{t('item_crafting.select_duck_description')}</span>
            <ModalBody className={st.modalBody}>
                {(duckArray as IDuckDetailsV2[]).map((duck) => (
                    <DuckSelectItem
                        isSelected={!!selectedDucks.find((item) => item.assetId === duck.assetId)}
                        duck={duck}
                        disableButton={
                            typeof sumDucksGeneration === 'undefined' ||
                            (!selectedDucks.find((item) => item.assetId === duck.assetId) &&
                                sumDucksGeneration >= (genValue as number))
                        }
                        onSelect={() => handleDucks(duck)}
                        key={duck.assetId}
                        t={t}
                    />
                ))}
            </ModalBody>
        </Modal>
    );
};

export default ItemIsDuckModal;
