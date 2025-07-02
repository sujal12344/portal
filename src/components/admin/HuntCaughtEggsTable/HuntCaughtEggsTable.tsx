import { useTranslation } from 'react-i18next';
import cn from 'classnames';
import dayjs from 'dayjs';
import { Link, useLocation } from 'react-router-dom';

import { DECIMAL } from '$shared/constants';
import type { AdminEgg } from '$shared/types';
import { urlString } from '$shared/utils';

import { calculateDistance } from '$/browser/geolocation';
import Spinner from '$/components/common/Spinner';
import { HUMAN_READABLE_DATE_TIME, ROUTES } from '$/constants';
import { getMapLink, getStaticMap } from '$/utils/syntaxHighlight';

import st from './HuntCaughtEggsTable.module.css';

interface Props {
    data: AdminEgg[];
    isFetching?: boolean;
    publicKey?: string | null;
    userSignature?: string | null;
    userSignatureTimestamp?: integer | null;
}

const HuntCaughtEggsTable = (props: Props): JSX.Element => {
    const { t } = useTranslation('AdminPages');
    const { data, isFetching, publicKey, userSignatureTimestamp, userSignature } = props;
    const { search } = useLocation();
    const query = new URLSearchParams(search);

    return (
        <div className={st.tableContainer}>
            <table className={cn(st.table, st.tableFixed)}>
                <thead>
                    <tr>
                        <th className={cn(st.td, st.th)}>{t('hunt_caught_eggs_table.number')}</th>
                        <th className={cn(st.td, st.th, st.eggOnMap)}>{t('hunt_caught_eggs_table.egg_on_map')}</th>
                        <th className={cn(st.td, st.th, st.screenshot)}>{t('hunt_caught_eggs_table.screenshot')}</th>
                        <th className={cn(st.td, st.th)}>{t('hunt_caught_eggs_table.created_opened')}</th>
                        <th className={cn(st.td, st.th)}>{t('hunt_caught_eggs_table.rope')}</th>
                        <th className={cn(st.td, st.th)}>{t('hunt_caught_eggs_table.received')}</th>
                        <th className={cn(st.td, st.th)}>{t('hunt_caught_eggs_table.paid')}</th>
                        <th className={cn(st.td, st.th)}>{t('hunt_caught_eggs_table.reward')}</th>
                        <th className={cn(st.td, st.th)}>{t('hunt_caught_eggs_table.receiver')}</th>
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
                            <td className={st.td}>{egg?.reward?.amount ? egg.reward.amount / DECIMAL.SPICE : 0}</td>
                            <td className={st.td}>
                                <Link
                                    to={`${ROUTES.ADMIN_HUNT_CAUGHT_EGGS}/?addressId=${
                                        egg.reward?.receiverAddress
                                    }&date=${query.get('date')}`}
                                >
                                    {egg.reward?.receiverAddress}
                                </Link>
                            </td>
                        </tr>
                    ))}

                    {!data.length && (
                        <tr className={st.tr}>
                            <td className={st.td} colSpan={7}>
                                {t('hunt_caught_eggs_table.no_data_found')}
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
