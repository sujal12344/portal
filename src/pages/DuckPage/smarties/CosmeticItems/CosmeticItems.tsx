import cn from 'classnames';

import type { AssetDetails, DuckConnectionType } from '$shared/types';
import { isJackpot } from '$shared/domain/animals';
import { AnimalConnection } from '$shared/types/animals';
import { getWearableItemGroups } from '$shared/domain/items';

import { ROUTES } from '$/constants';
import useDuckConnections from '$/hooks/duck/useDuckСonnections';
import useCosmeticItemsByGroup from '$/hooks/items/useCosmeticItemsByGroup';
import useConnections from '$/pages/AnimalPage/hooks/useConnections';
import { useRouteParams } from '$/hooks/react-router';
import useAuth from '$/hooks/useAuth';
import useDuckDetailsV2 from '$/hooks/duck/useDuckDetailsV2';

import st from './CosmeticItems.module.scss';
import Item from './Item';

const DEFAULT_CONNECTIONS: AnimalConnection[] = [];
const DEFAULT_USER_COSMETICS: Partial<Record<DuckConnectionType, AssetDetails[]>> = {};

const CosmeticItems = (): JSX.Element | null => {
    const forbiddenCombinationHeadTypes = ['HEAD', 'HELMET', 'MASK'];
    const { userAddress } = useAuth();
    const { nftId } = useRouteParams(ROUTES.DUCK);
    const { data: { name = '', owner, onSale, onFarming, inWars, inHunt, inRental } = {}, isLoading } =
        useDuckDetailsV2(nftId);
    const { data: duckConnections = DEFAULT_CONNECTIONS } = useDuckConnections(nftId);
    const { data: usersCosmetics = DEFAULT_USER_COSMETICS } = useCosmeticItemsByGroup(userAddress);
    const connections = useConnections(duckConnections, usersCosmetics, getWearableItemGroups());

    const isOwned = owner === userAddress;
    const isLocked = onSale || onFarming || inHunt || inWars || inRental;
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
        <div className={cn(st.cosmeticItemsList, { [st.locked]: isLocked || isJackpot(name) })}>
            {connections.map((item) => {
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
