import cn from 'classnames';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useLocation } from 'react-router-dom';

import HuntCaughtEggsSearch from '$/components/admin/HuntCaughtEggsSearch';
import Button from '$/components/common/Button';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useBan from '$/hooks/wars/useBan';
import useWars from '$/hooks/wars/useWars';
import useWarsLapInfo from '$/hooks/wars/useWarsLapInfo';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';

import ROUTES from '../../constants/routes';
import st from './AdminWarsMatchesPage.module.css';

const getJsonIndented = (obj) => JSON.stringify(obj, null, 4).replace(/["{[,\}\]]/g, '');
// const cleanObjectFromRounds = (obj) =>
//     obj.map(({ rounds, ...rest }) => {
//         return rest;
//     });

const JSONDisplayer = ({ children }) => (
    <div>
        <pre>{getJsonIndented(children)}</pre>
    </div>
);

const AdminWarsMatchesPage = (): JSX.Element => {
    const { mutateAsync: fetchLapsInfo, data } = useWarsLapInfo();
    const { t } = useTranslation();
    const { mutateAsync: ban } = useBan();
    const { data: wars } = useWars();

    const [address, setAddress] = useState('');
    const navigate = useNavigate();
    const { search } = useLocation();
    useEffect(() => {
        const searchParams = new URLSearchParams(search);
        const newAddress = searchParams.getAll('address')[0];

        if (newAddress) {
            setAddress(newAddress);
            fetchLapsInfo(newAddress);
        }
    }, [search, fetchLapsInfo]);

    const handleSearch = useEffectiveCallback((searchValue: string) => {
        navigate(`${ROUTES.ADMIN_WARS_MATCHES}?address=${searchValue}`);
    });
    const onBan = useEffectiveCallback((userAddress: string, warsId: string | undefined) => {
        if (warsId) {
            ban({ userAddress, gameId: warsId }).then(() => {
                showSuccessMessage(t, 'Banned succes');
            });
        } else {
            showErrorMessage(t, 'No wars id seems to be specified, cannot reset loses!');
        }
    });
    const resultData = data?.data;
    return (
        <div className={st.container}>
            <HuntCaughtEggsSearch onSearch={handleSearch} />
            <p>Showing matches started in the last 10 weeks for: {address}</p>
            <Button color="rose" onClick={() => onBan(address, wars?._id)} disabled={false}>
                Ban
            </Button>
            <div className={st.tableContainer}>
                <table className={st.table}>
                    <thead>
                        <tr>
                            <th className={cn(st.td, st.th)}>Match Id:</th>
                            <th className={cn(st.td, st.th)}>Match Details:</th>
                        </tr>
                    </thead>
                    <tbody>
                        {resultData?.result &&
                            resultData?.result.map((item: { _id: string | number }) => (
                                <tr key={item._id} className={st.tr}>
                                    <td className={st.td}>{item._id}</td>
                                    <td>
                                        <JSONDisplayer> {item} </JSONDisplayer>
                                    </td>
                                </tr>
                            ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminWarsMatchesPage;
