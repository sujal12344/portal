import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

import { ROUTES } from '$/constants';
import useFetchMergingItemsByDataTx from '$/pages/ItemMergingPage/assets/useFetchMergingItemsByDataTx';

import ActionButton from './ActionButton';

const CraftButton = ({ itemName }: { itemName: string }): JSX.Element => {
    const { data: recipes } = useFetchMergingItemsByDataTx();
    const recipe = recipes.find(({ name }) => itemName === name);
    const { t } = useTranslation('ItemCraftingPage');

    return (
        <>
            {recipe && (
                <Link to={ROUTES.ITEM_CRAFTING} style={{ color: 'white', textDecoration: 'none' }}>
                    <ActionButton color="secondary">{t('craft_btn')}</ActionButton>
                </Link>
            )}
        </>
    );
};

export default CraftButton;
