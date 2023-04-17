import collectiveFarmsRepository from '../repositories/collectiveFarms';

export const getShareTokensForCF = async (collectiveFarmAddresses: string[]): Promise<Map<string, string>> => {
    const map = new Map<string, string>();

    const shareTokens = await collectiveFarmsRepository.getShareTokens(collectiveFarmAddresses);

    shareTokens.forEach(({ value: farmShareAssetId, contract: collectiveFarmAddress }) => {
        map.set(farmShareAssetId, collectiveFarmAddress);
    });

    return map;
};
