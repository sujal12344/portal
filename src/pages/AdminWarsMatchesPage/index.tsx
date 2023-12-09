import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useHistory } from 'react-router';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import HuntCaughtEggsSearch from '$/components/admin/HuntCaughtEggsSearch';
import useWarsLapInfo from '$/hooks/wars/useWarsLapInfo';

import st from './AdminWarsMatchesPage.module.css';
import ROUTES from '../../constants/routes';

const AdminWarsMatchesPage = (): JSX.Element => {
    const { mutateAsync: fetchLapsInfo, data } = useWarsLapInfo();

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

    console.log(data);
    return (
        <div className={st.container}>
            <HuntCaughtEggsSearch onSearch={handleSearch} />
            <p>{address}</p>
            {/*<div className={st.card}>*/}
            {/*	<div className={st.raw}>*/}
            {/*		<Label>Duckling </Label>*/}
            {/*		{duckling && <Link to={generatePath(ROUTES.DUCKLING, {nftId: duckling})}>{duckling}</Link>}*/}
            {/*	</div>*/}
            {/*</div>*/}
        </div>
    );
};

export default AdminWarsMatchesPage;
