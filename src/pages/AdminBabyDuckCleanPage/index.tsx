import React from 'react';
import { generatePath } from 'react-router';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import cn from 'classnames';

import { FaultyDuckling } from '$shared/types/ducklings';

import Button from '$/components/common/Button';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useFaultyBabyDuck from '$/hooks/baby-ducks/useFaultyBabyDuck';
import useCleanBabyDuck from '$/hooks/baby-ducks/useCleanBabyDuck';
import ROUTES from '$/constants/routes';
import { showSuccessMessage } from '$/services/utils';

import st from './AdminBabyDuckCleanPage.module.css';

const AdminBabyDuckCleanPage = (): JSX.Element => {
    const { data: faulty } = useFaultyBabyDuck();
    const { t } = useTranslation();
    const { mutateAsync: payRewards } = useCleanBabyDuck();

    const onPay = useEffectiveCallback((ducklingId: string) => {
        payRewards({ assetId: ducklingId }).then(() => {
            showSuccessMessage(t, `Deleted successfully ${ducklingId}`);
        });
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
                <table className={st.table}>
                    <thead>
                        <tr>
                            <th className={cn(st.td, st.th)}>TxId:</th>
                            <th className={cn(st.td, st.th)}>Ducklings</th>
                        </tr>
                    </thead>
                    <tbody>
                        {faulty &&
                            faulty.map((item: FaultyDuckling) => (
                                <tr key={item._id} className={st.tr}>
                                    <td className={st.td}>
                                        <Link
                                            to={{
                                                pathname: `https://wavesexplorer.com/transactions/${item._id}?search=${item._id}`,
                                            }}
                                            target="_blank"
                                        >
                                            {item._id}
                                        </Link>
                                    </td>
                                    <td className={st.td}>
                                        {item.ducklings.map((duckling) => (
                                            <p key={duckling}>
                                                <Link
                                                    to={generatePath(ROUTES.DUCKLING, { nftId: duckling })}
                                                    target="_blank"
                                                >
                                                    {duckling}
                                                </Link>
                                                <div className={st.buttons}>
                                                    <Button
                                                        color="rose"
                                                        onClick={() => onPay(duckling)}
                                                        disabled={false}
                                                    >
                                                        Clean Duckling
                                                    </Button>
                                                </div>
                                            </p>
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

export default AdminBabyDuckCleanPage;
