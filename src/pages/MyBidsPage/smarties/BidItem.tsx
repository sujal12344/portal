import { Animal, Turtle } from '$/components/Cards';

import BidItemButton from './BidItemButton';
import { AuctionData } from '$shared/types/auctions';
import AbstractArtefactV2 from '$/components/Cards/Artefact/AbstractArtefactV2';
import DuckV2 from '$/components/Cards/DuckV2';
import { ANIMAL_PREFIXES } from '$shared/enums';
import { useAnimalDetailsV2 } from '$/hooks/animals';
import { ANIMAL_TYPE_BY_PREFIX } from '$shared/constants';
import useArtefactV2 from '$/hooks/items/useArtefactV2';
import { ITurtleDetailsLocked } from '$shared/types/turtles';
import { IAnimalDetailsLocked } from '$shared/types/animals';

interface Props {
    item: AuctionData & { type: string };
}

const BidItem: React.FC<Props> = ({ item }) => {
    const { assetId, type } = item;
    const animalType = ANIMAL_TYPE_BY_PREFIX[item.type];
    const { data: animal } = useAnimalDetailsV2(type !== 'ARTEFACT' ? item.assetId : '', animalType);
    const { data: artefact } = useArtefactV2(type === 'ARTEFACT' ? item.assetId : '');

    if (!artefact && !animal) {
        return null;
    }
    if (type === 'ARTEFACT' && artefact) {
        return (
            <AbstractArtefactV2
                isAuth
                key={assetId}
                artefact={artefact}
                footerEl={<BidItemButton auction={item} animalType={animalType} />}
            />
        );
    }
    if (type === ANIMAL_PREFIXES.DUCK && animal) {
        return (
            <DuckV2
                isAuth
                key={assetId}
                params={animal as any}
                footerEl={<BidItemButton auction={item} animalType={animalType} />}
            />
        );
    }
    if (type === ANIMAL_PREFIXES.TURTLE) {
        return (
            <Turtle
                isAuth
                key={assetId}
                params={animal as ITurtleDetailsLocked}
                footerEl={<BidItemButton auction={item} animalType={animalType} />}
            />
        );
    }
    if (type !== ANIMAL_PREFIXES.TURTLE && type !== ANIMAL_PREFIXES.DUCK) {
        return (
            <Animal
                isAuth
                key={assetId}
                params={animal as IAnimalDetailsLocked}
                footerEl={<BidItemButton auction={item} animalType={animalType} />}
                animalType={animalType}
            />
        );
    }

    return null;
};

export default BidItem;
