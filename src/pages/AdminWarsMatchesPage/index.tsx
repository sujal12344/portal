import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import cn from 'classnames';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import st from './AdminWarsMatchesPage.module.css';
import { useHistory } from 'react-router';
import ROUTES from '../../constants/routes';
import HuntCaughtEggsSearch from '$/components/admin/HuntCaughtEggsSearch';
import useWarsLapInfo from '$/hooks/wars/useWarsLapInfo';

const AdminWarsMatchesPage = (): JSX.Element => {
    const { mutateAsync: fetchLapsInfo, data, isLoading } = useWarsLapInfo();

    const [address, setAddress] = useState('');
    const history = useHistory();
    const { search } = useLocation();
    const { t } = useTranslation();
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

    const onPay = useEffectiveCallback((userAddress: string, warsId: string | undefined) => {});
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

            <div className={st.tableContainer}></div>
        </div>
    );
};

export default AdminWarsMatchesPage;
