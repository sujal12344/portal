import { FC, useState } from 'react';
import { getCosmeticImages } from '../../utils/getPlaygroundImages';
import Button from '$/components/common/Button';
import st from './ItemSelect.module.css';
import Modal from '$/components/common/Modal';
import getCosmetics from './getCosmetics';

const ItemSelect: FC<{ setCurrentCosmetic: (cosmetic: string[]) => void }> = ({ setCurrentCosmetic }) => {
    const [isShown, setShown] = useState<boolean>(false);
    const [selectedItems, setSelectedItems] = useState<string[]>([]);
    const itemList = getCosmetics();
    const uniqueItems = Object.entries(itemList).flatMap(([category, items]) =>
        items.map((item) => ({ ...item, category })),
    );
    const handleSelect = (item: string) => {
        setSelectedItems((prevItems) => [...prevItems, item]);
        setCurrentCosmetic(selectedItems);
        setShown(false);
    };

    return (
        <div className={st.itemSelect}>
            <Modal isShown={isShown} onClose={() => setShown(false)} className={st.modal}>
                <h1>Select Items</h1>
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
            <Button onClick={() => setShown(true)}>Select Item</Button>
        </div>
    );
};

export default ItemSelect;
