import { useRecoilValue } from 'recoil';

import useAuth from '$/hooks/useAuth';
import useDeletedEggs from '$/hooks/hunt/useDeletedEggs';
import state from '$/state';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import HuntCaughtEggsTable from '$/components/admin/HuntCaughtEggsTable';
import HuntCaughtEggsSearch from '$/components/admin/HuntCaughtEggsSearch';

import st from './AdminHuntDeletedEggsPage.module.scss';

const AdminHuntDeletedEggsPage = (): JSX.Element => {
    const { publicKey } = useAuth();
    const { mutateAsync: fetchDeletedEggs, data = [] } = useDeletedEggs();
    const userSignature = useRecoilValue(state.auth.userSignatureAtom);
    const userSignatureTimestamp = useRecoilValue(state.auth.userSignatureTimestampAtom);

    const handleSearch = useEffectiveCallback((searchValue: string) => {
        fetchDeletedEggs(searchValue);
    });

    return (
        <div className={st.container}>
            <HuntCaughtEggsSearch onSearch={handleSearch} />

            <HuntCaughtEggsTable
                data={data}
                publicKey={publicKey}
                userSignature={userSignature}
                userSignatureTimestamp={userSignatureTimestamp}
            />
        </div>
    );
};

export default AdminHuntDeletedEggsPage;
