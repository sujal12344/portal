import cn from 'classnames';

import type { AssetDetails } from '$shared/types';
import { AllAnimalProps, AnimalConnection, AnimalType } from '$shared/types/animals';
import { AnimalsConnectionType } from '$shared/types/connections';
import { isJackpot } from '$shared/domain/animals';

import useAuth from '$/hooks/useAuth';
import useCosmeticItemsByGroup from '$/hooks/items/useCosmeticItemsByGroup';
import st from './CosmeticItems.module.scss';
import Item from './Item';
import { getTextColorForBackground } from '$/components/Cards/EmptyStakingItem/utils';
import useConnections from '../../hooks/useConnections';
import { INCOMPATIBLE_ITEMS_NON_DUCKS_GROUP } from '$shared/constants';

const DEFAULT_CONNECTIONS: AnimalConnection[] = [];
const DEFAULT_USER_COSMETICS: Partial<Record<AnimalsConnectionType, AssetDetails[]>> = {};

const CosmeticItems = ({
    animalDetails,
    animalType,
}: {
    animalDetails: AllAnimalProps;
    animalType: AnimalType;
}): JSX.Element | null => {
    const forbiddenCombinationHeadTypes = ['HEAD', 'HELMET', 'MASK'];
    const { userAddress } = useAuth();

    const animalConnections = animalDetails?.connections ?? DEFAULT_CONNECTIONS;
    const { data: usersCosmetics = DEFAULT_USER_COSMETICS } = useCosmeticItemsByGroup(userAddress);
    Object.keys(usersCosmetics).forEach((key) => {
        usersCosmetics[key as AnimalsConnectionType] = usersCosmetics[key as AnimalsConnectionType]?.filter(
            (item) => !Object.keys(INCOMPATIBLE_ITEMS_NON_DUCKS_GROUP).includes(item.name),
        );
    });

    const isMutant = animalType === AnimalType.MUTANTS;
    const connections = useConnections(animalType, animalConnections, usersCosmetics);

    const isMutantFarming = (isMutant && animalDetails?.onFarming) || false;
    const isLocked = animalDetails?.onSale || (!isMutant && animalDetails?.onFarming) || isMutantFarming;
    const animalTypesFromAnimalConnections = animalConnections.map(({ type }) => type);
    const animalHasItemForbiddenCombination = animalTypesFromAnimalConnections.some((animalItemType) =>
        forbiddenCombinationHeadTypes.includes(animalItemType.toUpperCase()),
    );

    const hasForbiddenCombination = (typeGroup: string) => {
        const itemIsForbiddenCombination = forbiddenCombinationHeadTypes.some(
            (typeItem) => typeItem === typeGroup.toUpperCase(),
        );

        return animalHasItemForbiddenCombination && itemIsForbiddenCombination;
    };

    const isOwner = animalDetails?.owner === userAddress;

    return (
        <div
            className={cn(st.cosmeticItemsList, {
                [st.locked]: isLocked,
            })}
        >
            {isOwner &&
                connections.map((item) => {
                    if (isJackpot(animalDetails.name) && item.group !== 'pet') return null;

                    return (
                        <Item
                            {...item}
                            key={item.group}
                            isLocked={isLocked}
                            disabled={hasForbiddenCombination(item.group) || animalDetails.locks.length > 0}
                            className={st[getTextColorForBackground(animalType)]}
                            isOwner={isOwner}
                            isMutant={isMutant}
                            isMutantFarming={isMutantFarming}
                        />
                    );
                })}
        </div>
    );
};

export default CosmeticItems;
