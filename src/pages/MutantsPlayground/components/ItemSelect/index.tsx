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
    const uniqueItems = Object.entries(itemList).flatMap(([category, items]) =>
        items.map((item) => ({ ...item, category })),
    );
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
                    {uniqueItems.map((item) => {
                        if (item.category == 'HEAD') {
                            return null;
                        } else {
                            return (
                                <img
                                    onClick={() => handleSelect(item.name)}
                                    key={item.name}
                                    src={getCosmeticImages(item.name)}
                                />
                            );
                        }
                    })}
                </div>
            </Modal>
            <Button onClick={() => setShown(true)}>{t('mutants_playground.item_select.title')}</Button>
        </div>
    );
};

export default ItemSelect;
