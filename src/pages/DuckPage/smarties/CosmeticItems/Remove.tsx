import { FC, useState } from 'react';
import { useTranslation } from 'react-i18next';
import IsolatedScroll from 'react-isolated-scroll';
import { Link } from 'react-router-dom';

import { IArtefact, NftName } from '$shared/types';

import ROUTES from '$/constants/routes';
import useArtefactUser from '$/hooks/items/useArtefactUser';
import useAuth from '$/hooks/useAuth';

import st from './CosmeticItems.module.scss';
import RemoveItem from './RemoveItem';
import { IArtefactV2 } from '$shared/types/items';
import useArtefactUserV2 from '$/hooks/items/useArtefactUserV2';

interface IProps {
    name: NftName;
}

const Remove: FC<IProps> = ({ name }) => {
    const { t } = useTranslation();
    const { userAddress } = useAuth();
    const { data: items } = useArtefactUserV2(userAddress);
    const [selectedValue, setSelectedValue] = useState<string>();
    const [closeButton, setCloseButton] = useState<boolean>(true);

    const handleRadioClick = (e) => {
        e.stopPropagation();
        const value = e.target.value;
        setSelectedValue(value);
        setCloseButton(false);
    };
    const roboDuckItem =
        items === undefined ? ({} as IArtefactV2) : items.find((item) => (item.name as string) === 'ART-ROBODUCK');

    const roboDuckId = roboDuckItem?.assetId || '';
    const nameItem = name;
    const userChoice = selectedValue;
    if (!roboDuckItem) {
        return (
            <div className={st.emptySelection}>
                <p>{t('cosmetic.no_roboduck')}</p>
                <Link to={ROUTES.MARKETPLACE_OFFERS_STORE} className={st.marketplaceLink}>
                    {t('cosmetic.to_marketplace')}
                </Link>
            </div>
        );
    }
    return (
        <IsolatedScroll className={st.selection}>
            <label className={st.removeTitle}>{t('cosmetic.burn_item')}</label>
            <input type="radio" value="true" name="burn-item" onClick={handleRadioClick} /> True
            <input type="radio" value="false" name="burn-item" onClick={handleRadioClick} /> False
            <RemoveItem userChoice={userChoice} roboDuckId={roboDuckId} nameItem={nameItem} closeButton={closeButton} />
        </IsolatedScroll>
    );
};

export default Remove;
