import React from 'react';

import type { IArtefact } from '$shared/types';

import artefactService from '$/services/api/artefact';
import useDuckHouseDucks from '$/hooks/items/useDuckHouseDucks';
import Preloader from '$/components/common/Preloader';
import { CardsContainer } from '$/components/Cards';

import StakedDuckCard from './StakedDuckCard';
import st from './artefacts.module.css';

interface Props {
    item: IArtefact;
}

const DucksInHouse = ({ item }: Props): JSX.Element | null => {
    const { assetId, type, isLegacyStaked } = item;
    const { data: ducks, isLoading, isFetching } = useDuckHouseDucks(assetId, type, isLegacyStaked || false);

    if (!artefactService.isContainable(type)) {
        return null;
    }

    if (!ducks || isLoading || isFetching) {
        return <Preloader />;
    }

    return (
        <CardsContainer className={st.cardsContainer}>
            {ducks.map((duck) => (
                <StakedDuckCard key={duck.assetId} duck={duck} duckHouse={item} />
            ))}
        </CardsContainer>
    );
};

export default DucksInHouse;
