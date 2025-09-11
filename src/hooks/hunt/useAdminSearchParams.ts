import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import * as timezoneUtils from '$/utils/timezone';

dayjs.extend(utc);
dayjs.extend(timezone);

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
    const navigate = useNavigate();
    const { search, pathname } = useLocation();

    const [date, setDate] = useState(() => {
        const searchParams = new URLSearchParams(search);
        const newDate = searchParams.get('date');

        return newDate || dayjs().tz(timezoneUtils.CALENDAR_TIMEZONE).subtract(1, 'day').format(DATE);
    });

    useEffect(() => {
        const searchParams = new URLSearchParams(search);
        const newDate = searchParams.get('date');
        const newAddressId = searchParams.get('addressId');
        const newDeviceId = searchParams.get('deviceId');

        if (newDate) {
            const formattedDate = dayjs.tz(newDate, timezoneUtils.CALENDAR_TIMEZONE).format(DATE);
            setDate(formattedDate);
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

        navigate(`${pathname}?${searchParams.toString()}`);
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
