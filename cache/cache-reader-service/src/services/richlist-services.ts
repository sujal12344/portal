import richlistRespository from '../repository/richlist-repository';

export const getRichlists = async (addressIds: string[]) => {
    const richlist = await richlistRespository.getRichlists(addressIds);
    return richlist;
};

export const getExcludeds = async () => {
    const richlist = await richlistRespository.getExcludeds();
    return richlist;
};
