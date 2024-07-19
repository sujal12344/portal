import { FC } from 'react';

import { useFilters } from '../../hooks';
import { EItemTypes } from '../../types';
import DuckOffers from './DuckOffers';
import ArtefactOffers from './ArtefactOffers';
import StoreOffers from './StoreOffers';
import AnimalOffers from './AnimalOffers';

const TabOffers: FC = () => {
    const { currentParam: itemType } = useFilters('itemType');

    switch (itemType) {
        case EItemTypes.DUCKS:
            return <DuckOffers />;
        default:
            return <AnimalOffers />;
        case EItemTypes.ITEMS:
            return <ArtefactOffers />;
        case EItemTypes.STORE:
            return <StoreOffers />;
    }
};

export default TabOffers;
