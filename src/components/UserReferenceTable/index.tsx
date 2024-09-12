import React, { FC } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { UserReference } from '$shared/services/referrals/data-types';
import { DECIMAL } from '$shared/constants';

import st from './UserReferenceTable.module.scss';

interface IUserReferenceTable {
    references: UserReference[];
}

const UserReferenceTable: FC<IUserReferenceTable> = ({ references }) => {
    const { t } = useTranslation();
    return (
        <div className={st.container}>
            <h4 className={st.text}>{t('referrals.hunt_title')}</h4>
            <section className={st.sectionTable}>
                <table className="referrals-page-table-event">
                    <thead>
                        <tr>
                            <th>N</th>
                            <th>Referral</th>
                            <th>Total Earnings</th>
                            <th>Last Earnings</th>
                        </tr>
                    </thead>
                    <tbody>
                        {references?.length
                            ? references?.map(({ _id, address, earnings, lastEarnings }, length) => (
                                  <tr key={_id} className="referrals-page-table-row-event">
                                      <td>{length + 1}</td>
                                      <td>
                                          <Link to={`/portfolio/${address}/all`}>{address}</Link>
                                      </td>
                                      <td>{earnings ? `${(earnings / DECIMAL.SPICE).toFixed(4)} SPICE` : '-'}</td>
                                      <td>
                                          {lastEarnings ? `${(lastEarnings / DECIMAL.SPICE).toFixed(4)} SPICE` : '-'}
                                      </td>
                                  </tr>
                              ))
                            : null}
                    </tbody>
                </table>
            </section>
        </div>
    );
};

export default UserReferenceTable;
