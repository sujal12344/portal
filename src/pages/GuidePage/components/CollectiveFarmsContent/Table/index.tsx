import React, { FC } from 'react';
import { Trans } from 'react-i18next';

import { CommonCollectiveFarms } from '$shared/services/prices-and-balance';

import eggIcon from '$/assets/svg/egg.svg';

import st from './Table.module.scss';

interface Props {
    farms: CommonCollectiveFarms[];
    count: number;
    eggPrice: number;
}

const Table: FC<Props> = ({ farms, count, eggPrice }) => (
    <div className={st.container}>
        <table className={st.main}>
            <thead className={st.header}>
                <tr>
                    <th className={st.td}>
                        <Trans i18nKey="guide_page.content.collective_farms.table.farm" />
                    </th>
                    <th className={st.td}>
                        <Trans i18nKey="guide_page.content.collective_farms.table.apy" />
                    </th>
                    <th className={st.td}>
                        <Trans i18nKey="guide_page.content.collective_farms.table.reward" />
                    </th>
                </tr>
            </thead>

            <tbody>
                {farms.map(({ farmApy = 0, title, cover }) => {
                    const reward = (farmApy / 100) * count;

                    return (
                        <tr key={title}>
                            <td className={st.td}>
                                <img src={cover} alt="" className={st.logo} />
                                {title}
                            </td>
                            <td className={st.td}>{farmApy.toFixed(2)}</td>
                            <td className={st.td}>
                                {reward.toFixed(4)} <img src={eggIcon} alt="" className={st.egg} />{' '}
                                <span className={st.dollars}>~${Math.round(reward * eggPrice)}</span>
                            </td>
                        </tr>
                    );
                })}
            </tbody>
        </table>
    </div>
);

export default Table;
