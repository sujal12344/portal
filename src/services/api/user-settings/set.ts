import axios from 'axios';

import type { UserSettings } from '$shared/types';

import { API_URL } from '$/constants';

const set = async (address: addressId, settings: Partial<UserSettings>): Promise<Partial<UserSettings>> => {
    try {
        const { data } = await axios.patch<UserSettings>(`${API_URL}/v1/addresses/${address}/settings`, settings);

        return data ?? {};
    } catch (e) {
        return {};
    }
};

export default set;
