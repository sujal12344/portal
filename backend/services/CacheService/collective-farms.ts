import { ICollectiveFarmReward, ICollectiveFarmRewardPayment, ICollectiveFarms } from '$shared/types';

import { getBaseUrl } from './common';
import helperService from '../HelperService';

export const fetchCollectiveFarms = async (): Promise<ICollectiveFarms[]> => {
    const baseUrl = await getBaseUrl();

    return helperService.http.get<ICollectiveFarms[]>(`${baseUrl}/api/v1/collective-farms`).then(({ data }) => data);
};

export const fetchCollectiveFarmRewards = async (address: addressId): Promise<ICollectiveFarmReward[]> => {
    const baseUrl = await getBaseUrl();

    return helperService.http
        .get<ICollectiveFarmReward[]>(`${baseUrl}/api/v1/collective-farms/rewards/${address}`)
        .then(({ data }) => data);
};

export const fetchCollectiveFarmRewardPayments = async (
    address: addressId,
): Promise<ICollectiveFarmRewardPayment[]> => {
    const baseUrl = await getBaseUrl();

    return helperService.http
        .get<ICollectiveFarmRewardPayment[]>(`${baseUrl}/api/v1/collective-farms/rewards/${address}/payments`)
        .then(({ data }) => data);
};
