import { ROUTES } from '$/constants';
import { useRouteParams } from '$/hooks/react-router';
import { toLower } from '$/utils/functional';
import { getWearableItemGroups } from '$shared/domain/items';
import { AssetDetails } from '$shared/types';
import { AnimalConnection } from '$shared/types/animals';
import { AnimalsConnectionType, DuckConnectionType } from '$shared/types/connections';
import { DuckConnection } from '$shared/types/ducks';
import { useMemo } from 'react';

const useConnections = (
    animalType,
    animalConnection: Array<DuckConnection | AnimalConnection>,
    userCosmetics: Partial<Record<AnimalsConnectionType, AssetDetails[]>>,
    allowedItems: DuckConnectionType[] | string[],
) => {
    const nftId = useRouteParams(ROUTES[animalType]).nftId;
    return useMemo(() => {
        const headCosmetics = ['HEAD', 'HELMET', 'MASK'];
        const wearableItemGroups = getWearableItemGroups();

        const headItems = wearableItemGroups.filter((groupName) => headCosmetics.includes(groupName));
        const headAvailableItems = headItems.flatMap((groupName) => userCosmetics[groupName] ?? []);

        const headWear = headItems
            .map((part) => {
                const connection = animalConnection.find(({ type }) => type === part);
                if (connection) {
                    return connection;
                }
                return undefined;
            })
            .filter((item) => item)[0];

        const groups = wearableItemGroups
            .filter((item) => allowedItems.includes(item))
            .map((groupName) => {
                const group = toLower(groupName);
                let connection = animalConnection.find(({ type }) => {
                    const itemType = type
                        .split('_')
                        .filter((item) => item !== nftId)
                        .join('_');
                    return itemType == groupName;
                });

                let availableItems = userCosmetics[groupName] ?? [];
                if (group === 'head') {
                    availableItems = headAvailableItems;
                    connection = headWear;
                }

                if (connection) {
                    return {
                        group,
                        name: connection.item?.name,
                        assetId: connection.assetId,
                        availableItems,
                        boostValue: connection.boostValue,
                    };
                }

                return {
                    group,
                    availableItems,
                };
            });
        return groups;
    }, [animalConnection, userCosmetics, allowedItems, nftId]);
};
export default useConnections;
