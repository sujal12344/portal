import useAuth from '$/hooks/useAuth';
import useCosmeticItemsByGroup from '$/hooks/items/useCosmeticItemsByGroup';
import { INCOMPATIBLE_ITEMS_NON_DUCKS_GROUP } from '$shared/constants';

const useGetCosmetics = () => {
    const { userAddress } = useAuth();
    const { data: usersCosmetics } = useCosmeticItemsByGroup(userAddress);
    const uniqueItems = new Set<string>(
        Object.values(usersCosmetics ?? {})
            .flat()
            .map((item) => item.name),
    );
    const allowedItems = Array.from(uniqueItems).filter(
        (item) => INCOMPATIBLE_ITEMS_NON_DUCKS_GROUP[item] === undefined,
    );

    return allowedItems;
};

export default useGetCosmetics;
