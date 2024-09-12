import React, { FC } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { ReferralRanking } from '$shared/services/referrals/data-types';
import { DECIMAL } from '$shared/constants';

import st from './UserReferenceRankingTable.module.scss';

interface IUserReferenceRankingTable {
    ranking: ReferralRanking[];
}

const UserReferenceRankingTable: FC<IUserReferenceRankingTable> = ({ ranking }) => {
    const { t } = useTranslation();
    return (
        <div className={st.container}>
            <h4 className={st.text}>{t('referrals.ranking_title')}</h4>
            <section className={st.sectionTable}>
                <table className="referrals-page-table-event">
                    <thead>
                        <tr>
                            <th>N</th>
                            <th>Total Earnings</th>
                            <th>Referrals</th>
                        </tr>
                    </thead>
                    <tbody>
                        {ranking?.length
                            ? ranking?.map(({ _id, countEarnings, countTotal }, length) => (
                                  <tr key={_id} className="referrals-page-table-row-event">
                                      <td>{length + 1}</td>
                                      <td>
                                          <Link to={`/portfolio/${_id}/all`}>{_id}</Link>
                                      </td>
                                      <td>
                                          {countEarnings ? `${(countEarnings / DECIMAL.SPICE).toFixed(4)} SPICE` : '-'}
                                      </td>
                                      <td>{countTotal ? `${countTotal}` : '-'}</td>
                                  </tr>
                              ))
                            : null}
                    </tbody>
                </table>
            </section>
        </div>
    );
};

export default UserReferenceRankingTable;
