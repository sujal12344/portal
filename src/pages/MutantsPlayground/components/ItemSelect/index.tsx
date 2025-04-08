import { FC, useState } from 'react';
import { getCosmeticImages } from '../../utils/getPlaygroundImages';
import Button from '$/components/common/Button';
import st from './ItemSelect.module.css';
import Modal from '$/components/common/Modal';
import getCosmetics from './getCosmetics';
import { useTranslation } from 'react-i18next';

const ItemSelect: FC<{ setSelectedCosmetics: (cosmetic: string[]) => void; selectedCosmetics: string[] }> = ({
    setSelectedCosmetics,
    selectedCosmetics,
}) => {
    const { t } = useTranslation();
    const [isShown, setShown] = useState<boolean>(false);
    const itemList = getCosmetics();
    const handleSelect = (item: string) => {
        const newItems = [...selectedCosmetics, item];
        setSelectedCosmetics(newItems);
        setShown(false);
    };

    return (
        <div className={st.itemSelect}>
            <Modal isShown={isShown} onClose={() => setShown(false)} className={st.modal}>
                <h1>{t('mutants_playground.item_select.title')}</h1>
                <div className={st.items}>
                    {itemList.map((item) => (
                        <img onClick={() => handleSelect(item)} key={item} src={getCosmeticImages(item)} />
                    ))}
                </div>
            </Modal>
            <Button onClick={() => setShown(true)}>{t('mutants_playground.item_select.title')}</Button>
        </div>
    );
};

export default ItemSelect;
