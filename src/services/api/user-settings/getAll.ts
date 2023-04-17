import axios from 'axios';

import type { UserSettings } from '$shared/types';

import { API_URL } from '$/constants';

const getAll = async (address: addressId): Promise<Partial<UserSettings>> => {
    try {
        const { data } = await axios.get<UserSettings>(`${API_URL}/v1/addresses/${address}/settings`);

        return data ?? {};
    } catch (e) {
        return {};
    }
};

export default getAll;
