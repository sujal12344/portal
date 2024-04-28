import { useEffect, useState } from 'react';
import { useRecoilValue } from 'recoil';
import dayjs from 'dayjs';
import { Link, useHistory } from 'react-router-dom';

import { urlString } from '$shared/utils';

import useAuth from '$/hooks/useAuth';
import useCaughtEggs from '$/hooks/hunt/useCaughtEggs';
import state from '$/state';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import HuntCaughtEggsTable from '$/components/admin/HuntCaughtEggsTable';
import Text from '$/components/common/Text';
import Button from '$/components/common/Button';
import HuntCaughtEggsSearch from '$/components/admin/HuntCaughtEggsSearch';
import useAdminSearchParams from '$/hooks/hunt/useAdminSearchParams';
import { DATE, ROUTES } from '$/constants';

import st from './AdminHuntCaughtEggsPage.module.css';

const AdminHuntCaughtEggsPage = (): JSX.Element => {
    const { publicKey, requireSignature } = useAuth();
    const history = useHistory();
    const userSignature = useRecoilValue(state.auth.userSignatureAtom);
    const userSignatureTimestamp = useRecoilValue(state.auth.userSignatureTimestampAtom);
    const { date, addressId } = useAdminSearchParams();
    const [userAddressOrDeviceId, setUserAddressOrDeviceId] = useState(addressId);
    const [dDate, setDate] = useState(() => dayjs(date));
    const {
        data: { eggs: data = [], next, prev } = { eggs: [] },
        isFetching,
        error,
    } = useCaughtEggs({
        userAddressOrDeviceId,
        from: dDate.clone().format(DATE),
        to: dDate.clone().add(1, 'day').format(DATE),
    });

    const handleSearch = useEffectiveCallback((userAddressOrDeviceId: string) => {
        setUserAddressOrDeviceId(userAddressOrDeviceId || addressId);
    });
    const prevDate = useEffectiveCallback(() => {
        setDate(dDate.clone().subtract(1, 'day'));
    });
    const nextDate = useEffectiveCallback(() => {
        setDate(dDate.clone().add(1, 'day'));
    });

    useEffect(() => {
        if (userAddressOrDeviceId) {
            requireSignature();
        }
    }, [requireSignature, userAddressOrDeviceId]);

    useEffect(() => {
        history.push(urlString(ROUTES.ADMIN_HUNT_CAUGHT_EGGS, { addressId, date: dDate.format(DATE) }));
    }, [history, addressId, dDate]);

    useEffect(() => {
        if (addressId) {
            handleSearch(addressId);
        }
    }, [handleSearch, addressId]);

    return (
        <div className={st.container}>
            <div className={st.info}>
                {!!date && !!addressId && (
                    <>
                        <Link to={`${ROUTES.ADMIN_HUNT_DASHBOARD}/?date=${date}`}>← Go to dashboard</Link>
                        <div>
                            <Button onClick={prevDate} size="small" color="darkGray">
                                ←
                            </Button>
                            {date}
                            <Button onClick={nextDate} size="small" color="darkGray">
                                →
                            </Button>
                        </div>
                    </>
                )}
            </div>

            {addressId ? (
                <div className={st.addressInfo}>
                    <div className={st.address}>
                        <Text size="large" color="white">
                            {addressId}
                        </Text>
                    </div>
                    <div className={st.addressCursor}>
                        {prev && <Link to={`${ROUTES.ADMIN_HUNT_CAUGHT_EGGS}/?addressId=${prev}`}>←{prev}</Link>}

                        {next && <Link to={`${ROUTES.ADMIN_HUNT_CAUGHT_EGGS}/?addressId=${next}`}>{next}→</Link>}
                    </div>
                </div>
            ) : (
                <HuntCaughtEggsSearch onSearch={handleSearch} error={(error as Error)?.message} />
            )}

            <HuntCaughtEggsTable
                data={data}
                isFetching={isFetching}
                publicKey={publicKey}
                userSignature={userSignature}
                userSignatureTimestamp={userSignatureTimestamp}
            />
        </div>
    );
};

export default AdminHuntCaughtEggsPage;
