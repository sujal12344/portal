import React from 'react';
import cn from 'classnames';
import dayjs from 'dayjs';

import type { AdminEgg } from '$shared/types';
import { urlString } from '$shared/utils';

import { getMapLink, getStaticMap } from '$/utils/syntaxHighlight';
import { HUMAN_READABLE_DATE_TIME } from '$/constants';
import { calculateDistance } from '$/browser/geolocation';
import Spinner from '$/components/common/Spinner';

import st from './HuntCaughtEggsTable.module.css';

interface Props {
    data: AdminEgg[];
    isFetching?: boolean;
    publicKey?: string | null;
    userSignature?: string | null;
    userSignatureTimestamp?: integer | null;
}

const HuntCaughtEggsTable = (props: Props): JSX.Element => {
    const { data, isFetching, publicKey, userSignatureTimestamp, userSignature } = props;

    return (
        <div className={st.tableContainer}>
            <table className={cn(st.table, st.tableFixed)}>
                <thead>
                    <tr>
                        <th className={cn(st.td, st.th)}>N</th>
                        <th className={cn(st.td, st.th, st.eggOnMap)}>Egg on Map</th>
                        <th className={cn(st.td, st.th, st.screenshot)}>Screenshot</th>
                        <th className={cn(st.td, st.th)}>Created/Opened</th>
                        <th className={cn(st.td, st.th)}>Rope</th>
                        <th className={cn(st.td, st.th)}>Received</th>
                        <th className={cn(st.td, st.th)}>Paid</th>
                    </tr>
                </thead>

                <tbody className={cn({ [st.fetching]: isFetching })}>
                    {data.map((egg, index) => (
                        <tr className={st.tr} key={JSON.stringify(egg)}>
                            <td className={st.td}>{index + 1}</td>
                            <td className={st.td}>
                                <a href={getMapLink(egg.location)} target="_blank" rel="noreferrer">
                                    <img src={getStaticMap(egg.location, egg.userLocation)} alt="" />
                                </a>
                                <div className={st.distance}>
                                    {egg.userLocation?.coordinates?.[0] &&
                                        calculateDistance(
                                            {
                                                lng: egg.userLocation?.coordinates[0],
                                                lat: egg.userLocation?.coordinates[1],
                                            },
                                            {
                                                lng: egg.location?.coordinates[0],
                                                lat: egg.location?.coordinates[1],
                                            },
                                        ).toFixed()}
                                    <span className={st.meters}>m</span>
                                </div>
                            </td>
                            <td className={st.td}>
                                <img
                                    src={urlString(egg.eggUrl, {
                                        k: publicKey,
                                        s: userSignature,
                                        t: userSignatureTimestamp,
                                    })}
                                    alt=""
                                />
                            </td>
                            <td className={st.td}>
                                <div>{dayjs(egg.createdAt).format(HUMAN_READABLE_DATE_TIME)}</div>
                                <div>{dayjs(egg.openedAt).format(HUMAN_READABLE_DATE_TIME)}</div>
                                {dayjs(egg.openedAt).diff(dayjs(egg.createdAt), 'minutes', false)} min
                            </td>

                            <td className={st.td}>{egg?.ropeUsed ? '✅' : '❌'}</td>

                            <td className={st.td}>
                                {egg.reward?.receiverAddress === egg.openedByUserAddress ? '✅' : '❌'}
                            </td>

                            <td className={st.td}>{egg.reward?.paid ? '✅' : '❌'}</td>
                        </tr>
                    ))}

                    {!data.length && (
                        <tr className={st.tr}>
                            <td className={st.td} colSpan={7}>
                                No data found
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
            {isFetching && <Spinner className={st.spinner} />}
        </div>
    );
};

export default HuntCaughtEggsTable;
