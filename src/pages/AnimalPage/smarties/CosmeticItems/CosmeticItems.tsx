import { useMemo } from 'react';
import cn from 'classnames';

import type { AssetDetails } from '$shared/types';
import { AllAnimalProps, AnimalConnection, AnimalType } from '$shared/types/animals';
import { AnimalsConnectionType } from '$shared/types/connections';
import { isJackpot } from '$shared/domain/animals';
import { getWearableItemGroups } from '$shared/domain/items';

import { ROUTES } from '$/constants';
import useAuth from '$/hooks/useAuth';
import { useRouteParams } from '$/hooks/react-router';
import useCosmeticItemsByGroup from '$/hooks/items/useCosmeticItemsByGroup';
import { toLower } from '$/utils/functional';
import st from './CosmeticItems.module.scss';
import Item from './Item';
import { getTextColorForBackground } from '$/components/Cards/EmptyStakingItem/utils';
import useConnections from '../../hooks/useConnections';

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
    const incompatibleItems = ['ART-POMP', 'ART-XHAT', 'ART-XSCARF'];
    usersCosmetics.HEAD = usersCosmetics.HEAD?.filter((item) => !incompatibleItems.includes(item.name));
    usersCosmetics.ACCESSORY = usersCosmetics.ACCESSORY?.filter((item) => !incompatibleItems.includes(item.name));

    const isMutant = animalType === AnimalType.MUTANTS;
    const allowedItems = ['PET', 'BACK', 'TAIL', 'ACCESSORY', 'HEAD', 'HELMET', 'MASK'];
    const connections = useConnections(animalType, animalConnections, usersCosmetics, allowedItems);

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
                [st.locked]: isLocked || isJackpot(animalDetails.name),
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
                            disabled={hasForbiddenCombination(item.group)}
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
