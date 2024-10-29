import { useEffect } from 'react';

import { noop } from '$shared/utils';

import HuntDailyCaughtEggsTable from '$/components/admin/HuntDailyCaughtEggsTable';
import useNotPaidUsers from '$/hooks/hunt/useNotPaidUsers';
import useAuth from '$/hooks/useAuth';

import st from './AdminHuntNotPaidUsersPage.module.css';

const AdminHuntNotPaidUsersPage = (): JSX.Element => {
    const { requireSignature } = useAuth();

    const { data = [], isFetching } = useNotPaidUsers();

    useEffect(() => {
        requireSignature();
    }, [requireSignature]);

    return (
        <div className={st.container}>
            <div className={st.topBarContainer}>
                <div className={st.dataInfo}>
                    <span>Showing {data.length} entries</span>
                </div>
            </div>

            <HuntDailyCaughtEggsTable
                date=""
                data={data}
                isFetching={isFetching}
                onBlockUser={noop}
                onUnblockUser={noop}
                linkToPlayerInfo
            />
        </div>
    );
};

export default AdminHuntNotPaidUsersPage;
