import { useMemo } from 'react';
import cn from 'classnames';

import type { AssetDetails } from '$shared/types';
import { AnimalConnection, AnimalType } from '$shared/types/animals';
import { AnimalsConnectionType } from '$shared/types/connections';
import { isJackpot } from '$shared/domain/animals';
import { getWearableItemGroups } from '$shared/domain/items';

import { ROUTES } from '$/constants';
import useAuth from '$/hooks/useAuth';
import { useRouteParams } from '$/hooks/react-router';
import useCosmeticItemsByGroup from '$/hooks/items/useCosmeticItemsByGroup';
import { toLower } from '$/utils/functional';
import { useAnimalConnections, useAnimalDetailsV2 } from '$/hooks/animals';

import st from './CosmeticItems.module.scss';
import Item from './Item';
import useConnections from '../../hooks/useConnections';

const DEFAULT_CONNECTIONS: AnimalConnection[] = [];
const DEFAULT_USER_COSMETICS: Partial<Record<AnimalsConnectionType, AssetDetails[]>> = {};

const CosmeticItems = ({ animalType }: { animalType: AnimalType }): JSX.Element | null => {
    const forbiddenCombinationHeadTypes = ['HEAD', 'HELMET', 'MASK'];
    const { userAddress } = useAuth();
    const { nftId } = useRouteParams(ROUTES[animalType]);
    const { data: animalDetails, isLoading } = useAnimalDetailsV2(nftId, animalType);

    const { data: animalConnections = DEFAULT_CONNECTIONS } = useAnimalConnections(nftId, animalType);
    const { data: usersCosmetics = DEFAULT_USER_COSMETICS } = useCosmeticItemsByGroup(userAddress);
    const incompatibleItems = ['ART-POMP', 'ART-XHAT'];
    usersCosmetics.HEAD = usersCosmetics.HEAD?.filter((item) => !incompatibleItems.includes(item.name));

    const isMutant = animalType === AnimalType.MUTANTS;

    const connections = useMemo(() => {
        const allowedItems = ['PET', 'BACK', 'TAIL', 'ACCESSORY', 'HEAD', 'HELMET', 'MASK'];

        return getWearableItemGroups()
            .filter((item) => allowedItems.includes(item))
            .map((groupName) => {
                const group = toLower(groupName);
                const connection = animalConnections.find(({ type }) => type === groupName);
                const availableItems = usersCosmetics[groupName] ?? [];

                if (connection) {
                    return {
                        group,
                        name: connection.item?.name,
                        assetId: connection.assetId,
                        availableItems,
                    };
                }

                return {
                    group,
                    availableItems,
                };
            });
    }, [animalConnections, usersCosmetics]);

    const isLocked = animalDetails?.onSale || (!isMutant && animalDetails?.onFarming);
    const isMutantFarming = (isMutant && animalDetails?.onFarming) || false;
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

    if (isLoading || !animalDetails) {
        return <></>;
    }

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
                            className={isMutant ? st.mutantItemName : undefined}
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
