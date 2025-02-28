import { CardsContainer } from '$/components/Cards';
import Preloader from '$/components/common/Preloader';
import useDuckHouseDucks from '$/hooks/items/useDuckHouseDucks';
import artefactService from '$/services/api/artefact';

import StakedDuckCard from './StakedDuckCard';
import st from './artefacts.module.css';
import useAuth from '$/hooks/useAuth';
import { IArtefactV2 } from '$shared/types/items';
import { ArtefactType } from '$shared/types';

interface Props {
    item: IArtefactV2;
}

const DucksInHouse = ({ item }: Props): JSX.Element | null => {
    const { userAddress } = useAuth();
    const { assetId, name } = item;
    const { data: ducks, isLoading, isFetching } = useDuckHouseDucks(assetId, name, userAddress);

    if (!artefactService.isContainable(name)) {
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
