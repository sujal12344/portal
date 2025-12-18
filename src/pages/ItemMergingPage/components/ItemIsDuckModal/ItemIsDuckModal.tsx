import { Modal, ModalBody, ModalHeader } from 'reactstrap';
import { useTranslation } from 'react-i18next';
import { Dispatch, SetStateAction } from 'react';

import { IDuckDetailsV2 } from '$shared/types/ducks';

import st from './ItemIsDuckModal.module.scss';
import Button from '$/components/common/Button';
import DuckV2 from '$/components/Cards/DuckV2';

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
    const { t } = useTranslation(['ItemCraftingPage', 'translations'], { nsMode: 'fallback' });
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
                <h3>{t('select_duck')}</h3>
            </ModalHeader>
            <span>{t('select_duck_description')}</span>
            <ModalBody className={st.modalBody}>
                {(duckArray as IDuckDetailsV2[]).map((duck) => {
                    const isSelected = !!selectedDucks.find((item) => item.assetId === duck.assetId);
                    const disableButton =
                        typeof sumDucksGeneration === 'undefined' ||
                        (!isSelected && sumDucksGeneration >= (genValue as number));

                    return (
                        <DuckV2
                            withoutLink
                            withoutExtra
                            key={duck.assetId}
                            footerEl={
                                <Button
                                    disabled={disableButton}
                                    className={isSelected ? st.btnSelected : st.btn}
                                    onClick={() => handleDucks(duck)}
                                >
                                    {t('cosmetic.select')}
                                </Button>
                            }
                            buttonText="Select"
                            params={duck}
                        />
                    );
                })}
            </ModalBody>
        </Modal>
    );
};

export default ItemIsDuckModal;
