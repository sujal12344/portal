import React, { useMemo } from 'react';
import cn from 'classnames';

import type { AssetDetails, DuckConnection, DuckConnectionType } from '$shared/types';
import { Worlds } from '$shared/enums';
import { getWearableItemGroups } from '$shared/domain/items';
import { isJackpot } from '$shared/domain/ducks';

import { ROUTES } from '$/constants';
import useAuth from '$/hooks/useAuth';
import { useDuckDetails } from '$/hooks/duck';
import { useRouteParams } from '$/hooks/react-router';
import useDuckConnections from '$/hooks/duck/useDuckСonnections';
import useCosmeticItemsByGroup from '$/hooks/items/useCosmeticItemsByGroup';
import { toLower } from '$/utils/functional';

import st from './CosmeticItems.module.scss';
import Item from './Item';

const DEFAULT_CONNECTIONS: DuckConnection[] = [];
const DEFAULT_USER_COSMETICS: Partial<Record<DuckConnectionType, AssetDetails[]>> = {};

const CosmeticItems = (): JSX.Element | null => {
    const forbiddenCombinationHeadTypes = ['HEAD', 'HELMET', 'MASK'];
    const { userAddress } = useAuth();
    const { nftId } = useRouteParams(ROUTES.DUCK);
    const {
        data: { name = '', owner, onSale, onFarming, lockedInGame, isOnOpensea, inWars, world = Worlds.None } = {},
        isLoading,
    } = useDuckDetails(nftId);
    const { data: duckConnections = DEFAULT_CONNECTIONS } = useDuckConnections(nftId);
    const { data: usersCosmetics = DEFAULT_USER_COSMETICS } = useCosmeticItemsByGroup(userAddress);
    const connections = useMemo(
        () =>
            getWearableItemGroups().map((groupName) => {
                const group = toLower(groupName);
                const connection = duckConnections.find(({ type }) => type === groupName);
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
            }),
        [duckConnections, usersCosmetics],
    );
    const isOwned = owner === userAddress;
    const isLocked = onSale || onFarming || lockedInGame || isOnOpensea || inWars || world !== Worlds.None;
    const duckTypesFromDuckConnections = duckConnections.map(({ type }) => type);
    const duckHasItemForbiddenCombination = duckTypesFromDuckConnections.some((duckItemType) =>
        forbiddenCombinationHeadTypes.includes(duckItemType.toUpperCase()),
    );

    if (!isOwned || isLoading) {
        return null;
    }
    const hasForbiddenCombination = (typeGroup: string) => {
        const itemIsForbiddenCombination = forbiddenCombinationHeadTypes.some(
            (typeItem) => typeItem === typeGroup.toUpperCase(),
        );

        return duckHasItemForbiddenCombination && itemIsForbiddenCombination;
    };
    return (
        <div className={cn(st.cosmeticItemsList, { [st.locked]: isLocked || isJackpot({ name }) })}>
            {connections.map((item) => (
                <Item {...item} key={item.group} isLocked={isLocked} disabled={hasForbiddenCombination(item.group)} />
            ))}
        </div>
    );
};

export default CosmeticItems;
