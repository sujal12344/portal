import useAuth from '$/hooks/useAuth';
import useCosmeticItemsByGroup from '$/hooks/items/useCosmeticItemsByGroup';

const useGetCosmetics = () => {
    const { userAddress } = useAuth();
    const { data: usersCosmetics } = useCosmeticItemsByGroup(userAddress);
    const allowedItems = ['BACK', 'PET'];
    const availableCosmetics = usersCosmetics
        ? Object.keys(usersCosmetics)
              .filter((category) => allowedItems.includes(category))
              .reduce(
                  (acc, category) => {
                      const uniqueItems = new Map<string, { name: string; category: string }>();
                      usersCosmetics[category].forEach((item) => {
                          if (!uniqueItems.has(item.name)) {
                              uniqueItems.set(item.name, { name: item.name, category });
                          }
                      });
                      acc[category] = Array.from(uniqueItems.values());
                      return acc;
                  },
                  {} as Record<string, { name: string; category: string }[]>,
              )
        : {};

    return availableCosmetics;
};

export default useGetCosmetics;
