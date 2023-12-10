import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useHistory } from 'react-router';
import cn from 'classnames';
import { useTranslation } from 'react-i18next';

import Button from '$/components/common/Button';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import useBan from '$/hooks/wars/useBan';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import HuntCaughtEggsSearch from '$/components/admin/HuntCaughtEggsSearch';
import useWarsLapInfo from '$/hooks/wars/useWarsLapInfo';
import useWars from '$/hooks/wars/useWars';

import st from './AdminWarsMatchesPage.module.css';
import ROUTES from '../../constants/routes';

const getJsonIndented = (obj) => JSON.stringify(obj, null, 4).replace(/["{[,\}\]]/g, '');
const cleanObjectFromRounds = (obj) =>
    obj.map(({ rounds, ...rest }) => {
        return rest;
    });

const JSONDisplayer = ({ children }) => (
    <div>
        <pre>{getJsonIndented(cleanObjectFromRounds(children))}</pre>
    </div>
);

const AdminWarsMatchesPage = (): JSX.Element => {
    const { mutateAsync: fetchLapsInfo, data } = useWarsLapInfo();
    const { t } = useTranslation();
    const { mutateAsync: ban } = useBan();
    const { data: wars } = useWars();

    const [address, setAddress] = useState('');
    const history = useHistory();
    const { search } = useLocation();
    useEffect(() => {
        const searchParams = new URLSearchParams(search);
        const newAddress = searchParams.getAll('address')[0];

        if (newAddress) {
            setAddress(newAddress);
            //TODO: FETCHLAPINFO
            fetchLapsInfo(newAddress);
        }
    }, [
        search,
        //TODO: FETCHLAPINFO
        fetchLapsInfo,
    ]);

    const handleSearch = useEffectiveCallback((searchValue: string) => {
        history.push(`${ROUTES.ADMIN_WARS_MATCHES}?address=${searchValue}`);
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
    console.log(data?.data);
    const resultData = data?.data;
    return (
        <div className={st.container}>
            <HuntCaughtEggsSearch onSearch={handleSearch} />
            <p>{address}</p>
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
                            resultData?.result.map((item: any) => (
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
