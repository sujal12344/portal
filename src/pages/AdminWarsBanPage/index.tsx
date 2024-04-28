import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import cn from 'classnames';

import Button from '$/components/common/Button';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useBannedUser, { IPlayerType } from '$/hooks/wars/useBannedUser';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import useWars from '$/hooks/wars/useWars';
import useUnban from '$/hooks/wars/useUnban';

import st from './AdminWarsBanPage.module.css';

const AdminWarsBanPage = (): JSX.Element => {
    const { data: banned } = useBannedUser();
    const { t } = useTranslation();
    const { data: wars } = useWars();
    const { mutateAsync: unban } = useUnban();

    const onPay = useEffectiveCallback((userAddress: string, warsId: string | undefined) => {
        if (warsId) {
            unban({ userAddress, gameId: warsId }).then(() => {
                showSuccessMessage(t, 'Unbanned succes');
            });
        } else {
            showErrorMessage(t, 'No wars id seems to be specified, cannot reset loses!');
        }
    });
    return (
        <div className={st.container}>
            {/* <HuntCaughtEggsSearch onSearch={handleSearch}/> */}

            {/* <div className={st.card}> */}
            {/*	<div className={st.raw}> */}
            {/*		<Label>Duckling </Label> */}
            {/*		{duckling && <Link to={generatePath(ROUTES.DUCKLING, {nftId: duckling})}>{duckling}</Link>} */}
            {/*	</div> */}
            {/* </div> */}

            <div className={st.tableContainer}>
                <div>{wars?._id}</div>
                <table className={st.table}>
                    <thead>
                        <tr>
                            <th className={cn(st.td, st.th)}>Address:</th>
                            <th className={cn(st.td, st.th)}>Banned:</th>
                            <th className={cn(st.td, st.th)}>Ip:</th>
                            <th className={cn(st.td, st.th)}>Related:</th>
                        </tr>
                    </thead>
                    <tbody>
                        {banned &&
                            banned.map((item: IPlayerType) => (
                                <tr key={item.address} className={st.tr}>
                                    <td className={st.td}>
                                        {item.address}
                                        <br />
                                        <Link
                                            to={{
                                                pathname: `https://wavesexplorer.com/addresses/${item.address}?search=${item.address}`,
                                            }}
                                            target="_blank"
                                        >
                                            Explorer
                                        </Link>
                                        <br />
                                        <Link to={`/admin/wars/matches?address=${item.address}`} target="_blank">
                                            Matches
                                        </Link>
                                    </td>
                                    <td className={st.td}>
                                        <p>{item.isBanned.toString()} </p>
                                        <Button
                                            color="rose"
                                            onClick={() => onPay(item.address, wars?._id)}
                                            disabled={false}
                                        >
                                            Unban
                                        </Button>
                                    </td>
                                    <td className={st.td}>
                                        <p>{item.lastIp} </p>
                                    </td>
                                    <td className={st.td}>
                                        {item?.linkedAccounts?.result &&
                                            item.linkedAccounts.result.map((item) => (
                                                <p key={item.address}>{item.address} </p>
                                            ))}
                                    </td>
                                </tr>
                            ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminWarsBanPage;
