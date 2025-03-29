import cn from 'classnames';

import type { AssetDetails, DuckConnectionType } from '$shared/types';
import { isJackpot } from '$shared/domain/animals';
import { AnimalConnection, AnimalType } from '$shared/types/animals';
import { getWearableItemGroups } from '$shared/domain/items';

import useCosmeticItemsByGroup from '$/hooks/items/useCosmeticItemsByGroup';
import useConnections from '$/pages/AnimalPage/hooks/useConnections';
import useAuth from '$/hooks/useAuth';

import st from './CosmeticItems.module.scss';
import Item from './Item';
import { IDuckDetailsLocked } from '$shared/types/ducks';

const DEFAULT_CONNECTIONS: AnimalConnection[] = [];
const DEFAULT_USER_COSMETICS: Partial<Record<DuckConnectionType, AssetDetails[]>> = {};

const CosmeticItems = ({ duckDetails }: { duckDetails: IDuckDetailsLocked }): JSX.Element | null => {
    const forbiddenCombinationHeadTypes = ['HEAD', 'HELMET', 'MASK'];
    const { userAddress } = useAuth();
    const { name = '', owner, onSale, onFarming, inWars, inHunt, inRental, connections: duckConnections } = duckDetails;
    const { data: usersCosmetics = DEFAULT_USER_COSMETICS } = useCosmeticItemsByGroup(userAddress);
    const animalConnections = duckConnections ?? DEFAULT_CONNECTIONS;

    const connections = useConnections(AnimalType.DUCKS, animalConnections, usersCosmetics, getWearableItemGroups());
    const filteredConnections = connections.map((connection) => {
        if (connection.group === 'head') {
            return {
                ...connection,
                availableItems:
                    duckDetails.canBreed || duckDetails.name.split('-')[1].startsWith('S')
                        ? connection.availableItems.filter((item) => item.name !== 'ART-POMP')
                        : connection.availableItems,
            };
        }
        return connection;
    });

    const isOwned = owner === userAddress;
    const isLocked = onSale || onFarming || inHunt || inWars || inRental;
    const duckTypesFromDuckConnections = duckConnections?.map(({ type }) => type);
    const duckHasItemForbiddenCombination = duckTypesFromDuckConnections?.some((duckItemType) =>
        forbiddenCombinationHeadTypes.includes(duckItemType.toUpperCase()),
    );

    if (!isOwned) {
        return null;
    }
    const hasForbiddenCombination = (typeGroup: string) => {
        const itemIsForbiddenCombination = forbiddenCombinationHeadTypes.some(
            (typeItem) => typeItem === typeGroup.toUpperCase(),
        );

        return duckHasItemForbiddenCombination && itemIsForbiddenCombination;
    };

    return (
        <div className={cn(st.cosmeticItemsList, { [st.locked]: isLocked || isJackpot(name) })}>
            {filteredConnections.map((item) => {
                if (isJackpot(name) && item.group !== 'pet') return;

                return (
                    <Item
                        {...item}
                        key={item.group}
                        isLocked={isLocked}
                        disabled={hasForbiddenCombination(item.group)}
                    />
                );
            })}
        </div>
    );
};

export default CosmeticItems;
