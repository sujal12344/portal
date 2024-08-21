import richlistRespository from '../repository/richlist-repository';

export const getRichlists = async (addressIds: string[]) => {
    const richlist = await richlistRespository.getRichlists(addressIds);
    return richlist;
};

export const getExcludeds = async () => {
    const richlist = await richlistRespository.getExcludeds();
    return richlist;
};

export const getTotalCirculationEggs = async (assets: Record<string, number>) => {
    const richlist = await richlistRespository.getExcludeds();
    const filteredResults: string[] = Object.keys(assets).filter((key) => !richlist.some((exc) => exc.address === key));
    let totalEggsValues = 0;
    filteredResults.forEach((key) => {
        totalEggsValues += assets[key];
    });
    return Number((totalEggsValues / 1e8).toFixed(2));
};
