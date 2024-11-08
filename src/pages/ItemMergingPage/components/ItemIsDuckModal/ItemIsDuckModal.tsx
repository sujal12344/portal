import { Modal, ModalBody, ModalHeader } from 'reactstrap';
import { Dispatch, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';

import { Duckling } from '$shared/types';
import { IDuckDetailsV2 } from '$shared/types/ducks';
import { IAnimalDetailsV2 } from '$shared/types/animals';

import DuckSelectItem from '../DuckSelectItem/duckSelectItem';
import DucklingSelectItem from '../DucklingsSelectItem/DucklingSelectItem';
import st from './ItemIsDuckModal.module.scss';
import { RecipeDataProps } from '../../assets/types';

type ItemIsDuckModalProps = {
    duckArray: Array<IDuckDetailsV2 | Duckling>;
    isOpen: boolean;
    closeModal: () => void;
    selectedDucks: Array<IDuckDetailsV2 | Duckling>;
    isBabyDuck?: boolean;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    setSelectedDucks: Dispatch<SetStateAction<any[]>>;
    summedSelectedBabyDucksValue?: number;
    selectedRecipe?: RecipeDataProps | null;
};

const ItemIsDuckModal = ({
    duckArray,
    isOpen,
    closeModal,
    selectedDucks,
    setSelectedDucks,
    isBabyDuck,
    summedSelectedBabyDucksValue,
    selectedRecipe,
}: ItemIsDuckModalProps): JSX.Element => {
    const { t } = useTranslation();
    const handleDucks = (item: Duckling | IAnimalDetailsV2) => {
        const findDuckling = selectedDucks.find((duck) => item.assetId === duck.assetId);
        if (findDuckling) {
            const filteredArr = selectedDucks.filter((duck) => duck.assetId !== item.assetId);
            setSelectedDucks(filteredArr);
            return;
        }

        setSelectedDucks((prev) => [...prev, item]);
    };

    return (
        <Modal isOpen={isOpen} toggle={closeModal} className={st.selectDuckModal}>
            <ModalHeader>
                <h3>{isBabyDuck ? t('item_crafting.select_ducklings') : t('item_crafting.select_duck')}</h3>
            </ModalHeader>
            {!isBabyDuck && <span>{t('item_crafting.select_duck_description')}</span>}
            <ModalBody className={st.modalBody}>
                {isBabyDuck ? (
                    <>
                        {`${t('common.total')} ${summedSelectedBabyDucksValue}`}
                        {(duckArray as Duckling[]).map((duckling) => (
                            <DucklingSelectItem
                                key={duckling.assetId}
                                duckling={duckling}
                                isSelected={
                                    !!selectedDucks.find((selectedDuck) => selectedDuck.assetId === duckling.assetId)
                                }
                                onClick={() => handleDucks(duckling)}
                                summedSelectedBabyDucksValue={summedSelectedBabyDucksValue as number}
                                ducklingsPercent={
                                    selectedRecipe?.ducklingsPercent ? selectedRecipe.ducklingsPercent : 0
                                }
                            />
                        ))}
                    </>
                ) : (
                    <>
                        {(duckArray as IDuckDetailsV2[]).map((duck) => (
                            // eslint-disable-next-line react/jsx-key
                            <DuckSelectItem
                                isSelected={!!selectedDucks.find((item) => item.assetId === duck.assetId)}
                                duck={duck}
                                disableButton={
                                    !selectedDucks.find((item) => item.assetId === duck.assetId) &&
                                    selectedDucks.length > 0
                                }
                                onSelect={(duckling) => {
                                    handleDucks(duckling);
                                }}
                                key={duck.assetId}
                                t={t}
                            />
                        ))}
                    </>
                )}
            </ModalBody>
        </Modal>
    );
};

export default ItemIsDuckModal;
