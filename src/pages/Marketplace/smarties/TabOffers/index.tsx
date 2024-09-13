import { FC } from 'react';

import { useFilters } from '../../hooks';
import { EItemTypes } from '../../types';
import DuckOffers from './DuckOffers';
import ArtefactOffers from './ArtefactOffers';
import StoreOffers from './StoreOffers';
import MutantsOffers from './MutantsOffers';
import AnimalOffers from './AnimalOffers';
import TurtleOffers from './TurtleOffers';

const TabOffers: FC = () => {
    const { currentParam: itemType } = useFilters('itemType');
    switch (itemType) {
        case EItemTypes.DUCKS:
            return <DuckOffers />;
        case EItemTypes.TURTLES:
            return <TurtleOffers />;
        case EItemTypes.MUTANTS:
            return <MutantsOffers />;
        case EItemTypes.ITEMS:
            return <ArtefactOffers />;
        case EItemTypes.STORE:
            return <StoreOffers />;
        default:
            return <AnimalOffers />;
    }
};

export default TabOffers;
