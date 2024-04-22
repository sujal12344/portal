import dayjs from 'dayjs';
import { useEffect, useState } from 'react';
import { useHistory, useLocation } from 'react-router-dom';

import { isAddress } from '$shared/domain/guards';

import { DATE } from '$/constants';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';

const useAdminSearchParams = (): {
    date: string;
    setDate: (date: string) => void;
    setAddressOrDeviceId: (val: string) => void;
    addressId?: string;
    deviceId?: string;
} => {
    const [addressId, setAddressId] = useState<string>();
    const [deviceId, setDeviceId] = useState<string>();
    const history = useHistory();
    const { search, pathname } = useLocation();

    const [date, setDate] = useState(() => {
        const searchParams = new URLSearchParams(search);
        const newDate = searchParams.getAll('date')[0];

        return newDate || dayjs().subtract(1, 'day').format(DATE);
    });

    useEffect(() => {
        const searchParams = new URLSearchParams(search);
        const newDate = searchParams.getAll('date')[0];
        const newAddressId = searchParams.getAll('addressId')[0];
        const newDeviceId = searchParams.getAll('deviceId')[0];

        if (newDate) {
            setDate(newDate);
        }

        if (newAddressId) {
            setAddressId(newAddressId);
        }

        if (newDeviceId) {
            setDeviceId(newDeviceId);
        }
    }, [search, date]);

    const setAddressOrDeviceId = useEffectiveCallback((val: string) => {
        const searchParams = new URLSearchParams(search);

        if (isAddress(val)) {
            searchParams.delete('deviceId');
            searchParams.set('addressId', val);
            //            setDeviceId(undefined);
            //            setAddressId(val);
        } else {
            searchParams.delete('addressId');
            searchParams.set('addressId', val);
            //            setDeviceId(undefined);
            //            setDeviceId(val);
        }

        history.push(`${pathname}?${searchParams.toString()}`);
    });

    return {
        date,
        setDate,
        setAddressOrDeviceId,
        addressId,
        deviceId,
    };
};

export default useAdminSearchParams;
