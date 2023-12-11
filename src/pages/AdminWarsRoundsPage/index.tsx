import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useHistory } from 'react-router';
import cn from 'classnames';

import useRoundWinnerInfo from '$/hooks/wars/useRoundWinnerInfo';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import HuntCaughtEggsSearch from '$/components/admin/HuntCaughtEggsSearch';

import st from './AdminWarsRoundsPage.module.css';
import ROUTES from '../../constants/routes';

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
    const { mutateAsync: fetchRoundsInfo, data } = useRoundWinnerInfo();

    const [winner, setWinner] = useState('');
    const history = useHistory();
    const { search } = useLocation();
    useEffect(() => {
        const searchParams = new URLSearchParams(search);
        const newWinner = searchParams.getAll('winner')[0];

        if (newWinner) {
            setWinner(newWinner);
            fetchRoundsInfo(newWinner);
        }
    }, [search, fetchRoundsInfo]);

    const handleSearch = useEffectiveCallback((searchValue: string) => {
        history.push(`${ROUTES.ADMIN_WARS_ROUNDS}?winner=${searchValue}`);
    });

    console.log(data?.data);
    const resultData = data?.data;
    return (
        <div className={st.container}>
            <HuntCaughtEggsSearch onSearch={handleSearch} />
            <p>Showing rounds data for: {winner}</p>
            <div className={st.tableContainer}>
                <table className={st.table}>
                    <thead>
                        <tr>
                            <th className={cn(st.td, st.th)}>Finished at:</th>
                            <th className={cn(st.td, st.th)}>Match Details:</th>
                        </tr>
                    </thead>
                    <tbody>
                        {resultData?.result[0]?.rounds &&
                            resultData?.result[0]?.rounds.map((item: any) => (
                                <tr key={item.finishedAt} className={st.tr}>
                                    <td className={st.td}>{item.finishedAt}</td>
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
