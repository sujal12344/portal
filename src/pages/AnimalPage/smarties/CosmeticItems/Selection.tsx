import React, { FC } from 'react';
import { Link } from 'react-router-dom';
import IsolatedScroll from 'react-isolated-scroll';
import { useTranslation } from 'react-i18next';

import ROUTES from '$/constants/routes';

import AvailableItem from './AvailableItem';
import st from './CosmeticItems.module.scss';

interface IProps {
    content: Array<{ name: string; assetId: assetId }>;
}

const Selection: FC<IProps> = ({ content }) => {
    const { t } = useTranslation();
    console.log(content);
    if (!content.length) {
        return (
            <div className={st.emptySelection}>
                <p>{t('cosmetic.no_item')}</p>
                <Link to={ROUTES.MARKETPLACE_OFFERS} className={st.marketplaceLink}>
                    {t('cosmetic.to_marketplace')}
                </Link>
            </div>
        );
    }

    return (
        <IsolatedScroll className={st.selection}>
            {content.map(({ name, assetId }) => (
                <AvailableItem key={assetId} assetId={assetId} name={name} />
            ))}
        </IsolatedScroll>
    );
};

export default Selection;
