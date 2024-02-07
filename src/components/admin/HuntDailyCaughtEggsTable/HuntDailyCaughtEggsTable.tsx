import cn from 'classnames';
import React, { useMemo } from 'react';
import iterare from 'iterare';

import { type IteratorWithOperators } from 'iterare/lib/iterate';

import { AdminHuntDailyCaughtEggsReward, AdminUserWithEggs } from '$/types/duck';
import Checkbox from '$/components/common/Checkbox';
import { useCheckboxState } from '$/hooks/form-elements';
import Text from '$/components/common/Text';
import Spinner from '$/components/common/Spinner';
import { pipe, when } from '$/utils/functional';

import HuntDailyCaughtEggsTableRow from '../HuntDailyCaughtEggsTableRow';
import st from './HuntDailyCaughtEggsTable.module.css';

interface Props {
    data: AdminUserWithEggs[];
    date: string;
    isFetching: boolean;
    eggReward?: AdminHuntDailyCaughtEggsReward | undefined;
    onBlockUser: (user) => void;
    onUnblockUser: (user) => void;
    linkToPlayerInfo?: boolean;
}

const HuntDailyCaughtEggsTable = (props: Props): JSX.Element => {
    const { data, date, onBlockUser, onUnblockUser, eggReward, isFetching, linkToPlayerInfo } = props;
    const [hideSubmittedCheats, setHideSubmittedCheats] = useCheckboxState(true);
    const [hideTrustworthy, setHideTrustworthy] = useCheckboxState(false);
    const [showReferrer, setShowReferrer] = useCheckboxState(false);

    const tableData = useMemo(() => {
        const filters = pipe(
            when(
                () => hideSubmittedCheats,
                (data: IteratorWithOperators<AdminUserWithEggs>) =>
                    data.filter((item) => !item.cheats?.[0]?.submittedCheatsCount),
            ),
            when(
                () => hideTrustworthy,
                (data: IteratorWithOperators<AdminUserWithEggs>) => data.filter((item) => !item.trustworthy),
            ),
        );

        return filters(iterare(data)).toArray();
    }, [hideSubmittedCheats, hideTrustworthy, data]);

    return (
        <div className={st.tableContainer}>
            <Checkbox className={st.checkbox} checked={hideSubmittedCheats} onChange={setHideSubmittedCheats}>
                <Text size="small">Hide Submitted Cheats</Text>
            </Checkbox>
            <Checkbox className={st.checkbox} checked={hideTrustworthy} onChange={setHideTrustworthy}>
                <Text size="small" color="green">
                    Hide trustworthy
                </Text>
            </Checkbox>
            <Checkbox className={st.checkbox} checked={showReferrer} onChange={setShowReferrer}>
                <Text size="small" color="green">
                    Show Referrer Buttons
                </Text>
            </Checkbox>
            <table className={st.table}>
                <thead>
                    <tr>
                        <th className={cn(st.td, st.th)}>N</th>
                        <th className={cn(st.td, st.th)}>User Address</th>
                        <th className={cn(st.td, st.th)}>Eggs</th>
                        <th className={cn(st.td, st.th)}>Total Reward</th>
                        <th className={cn(st.td, st.th)}>Ducks in hunt</th>
                        <th className={cn(st.td, st.th, st.screenshot)}>Cheats</th>
                        <th className={cn(st.td, st.th, st.screenshot)}>-</th>

                        <th className={cn(st.td, st.th)}>Referrer</th>
                        {showReferrer ? <th className={cn(st.td, st.th, st.screenshot)}>Approve Referrer</th> : null}
                    </tr>
                </thead>

                <tbody className={cn({ [st.fetching]: isFetching })}>
                    {tableData.map((item: AdminUserWithEggs, i) => (
                        <HuntDailyCaughtEggsTableRow
                            key={item.userAddress}
                            index={i}
                            user={item}
                            onBlockUser={onBlockUser}
                            onUnblockUser={onUnblockUser}
                            date={date}
                            eggReward={eggReward}
                            linkToPlayerInfo={linkToPlayerInfo}
                            showReferrer={showReferrer}
                        />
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

export default HuntDailyCaughtEggsTable;
