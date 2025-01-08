import type { IArtefact } from '$shared/types';

import { CardsContainer } from '$/components/Cards';
import Preloader from '$/components/common/Preloader';
import useDuckHouseDucks from '$/hooks/items/useDuckHouseDucks';
import artefactService from '$/services/api/artefact';

import StakedDuckCard from './StakedDuckCard';
import st from './artefacts.module.css';
import useAuth from '$/hooks/useAuth';

interface Props {
    item: IArtefact;
}

const DucksInHouse = ({ item }: Props): JSX.Element | null => {
    const { userAddress } = useAuth();
    const { assetId, type } = item;
    const { data: ducks, isLoading, isFetching } = useDuckHouseDucks(assetId, type, userAddress);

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
