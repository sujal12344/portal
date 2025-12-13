import { Modal, ModalBody, ModalHeader } from 'reactstrap';
import { useTranslation } from 'react-i18next';
import { Dispatch, SetStateAction } from 'react';

import { Duckling } from '$shared/types';
import { IDuckDetailsV2 } from '$shared/types/ducks';

import DucklingSelectItem from '../DucklingsSelectItem/DucklingSelectItem';
import st from './ItemIsDuckModal.module.scss';
import { RecipeDataProps } from '../../assets/types';

type ItemIsDucklingModalProps = {
    duckArray: Array<IDuckDetailsV2 | Duckling>;
    isOpen: boolean;
    closeModal: () => void;
    selectedDucklings: Duckling[];
    setSelectedDucklings: Dispatch<SetStateAction<Duckling[]>>;
    summedSelectedBabyDucksValue?: number;
    selectedRecipe?: RecipeDataProps | null;
};

const ItemIsDucklingModal = ({
    duckArray,
    isOpen,
    closeModal,
    selectedDucklings,
    setSelectedDucklings,
    summedSelectedBabyDucksValue,
    selectedRecipe,
}: ItemIsDucklingModalProps): JSX.Element => {
    const { t } = useTranslation(['ItemCraftingPage', 'translations'], { nsMode: 'fallback' });
    const handleDucks = (item: Duckling) => {
        const findDuckling = selectedDucklings.find((duck) => item.assetId === duck.assetId);
        if (findDuckling) {
            const filteredArr = selectedDucklings.filter((duck) => duck.assetId !== item.assetId);

            setSelectedDucklings(filteredArr);
            return;
        }

        setSelectedDucklings((prev) => [...prev, item]);
    };

    return (
        <Modal isOpen={isOpen} toggle={closeModal} className={st.selectDuckModal}>
            <ModalHeader>
                <h3>{t('select_ducklings')}</h3>
                <p className={st.smallText}>{t('baby_duck.start_percentage_description')}</p>
            </ModalHeader>
            <ModalBody className={st.modalBody}>
                {`${t('common.total')} ${summedSelectedBabyDucksValue}`}
                {(duckArray as Duckling[]).map((duckling) => (
                    <DucklingSelectItem
                        key={duckling.assetId}
                        duckling={duckling}
                        isSelected={
                            !!selectedDucklings.find(
                                (selectedDuckling) => selectedDuckling.assetId === duckling.assetId,
                            )
                        }
                        onClick={() => handleDucks(duckling)}
                        summedSelectedBabyDucksValue={summedSelectedBabyDucksValue as number}
                        ducklingsPercent={selectedRecipe?.ducklingsPercent ? selectedRecipe.ducklingsPercent : 0}
                    />
                ))}
            </ModalBody>
        </Modal>
    );
};

export default ItemIsDucklingModal;
