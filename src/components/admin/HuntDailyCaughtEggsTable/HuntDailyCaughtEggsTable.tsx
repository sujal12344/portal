import { useTranslation } from 'react-i18next';
import cn from 'classnames';
import iterare from 'iterare';
import { useMemo } from 'react';

import { type IteratorWithOperators } from 'iterare/lib/iterate';

import Checkbox from '$/components/common/Checkbox';
import Spinner from '$/components/common/Spinner';
import Text from '$/components/common/Text';
import { useCheckboxState } from '$/hooks/form-elements';
import { AdminHuntDailyCaughtEggsReward, AdminUserWithEggs } from '$/types/duck';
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
    const { t } = useTranslation('AdminPages');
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
                <Text size="small">{t('hunt_daily_caught_eggs_table.hide_submitted_cheats')}</Text>
            </Checkbox>
            <Checkbox className={st.checkbox} checked={hideTrustworthy} onChange={setHideTrustworthy}>
                <Text size="small" color="green">
                    {t('hunt_daily_caught_eggs_table.hide_trustworthy')}{' '}
                </Text>
            </Checkbox>
            <Checkbox className={st.checkbox} checked={showReferrer} onChange={setShowReferrer}>
                <Text size="small" color="green">
                    {t('hunt_daily_caught_eggs_table.show_referrer_buttons')}{' '}
                </Text>
            </Checkbox>
            <table className={st.table}>
                <thead>
                    <tr>
                        <th className={cn(st.td, st.th)}>{t('hunt_daily_caught_eggs_table.number')}</th>
                        <th className={cn(st.td, st.th)}>{t('hunt_daily_caught_eggs_table.user_address')}</th>
                        <th className={cn(st.td, st.th)}>{t('hunt_daily_caught_eggs_table.eggs')}</th>
                        <th className={cn(st.td, st.th)}>{t('hunt_daily_caught_eggs_table.total_reward')}</th>
                        <th className={cn(st.td, st.th)}>{t('hunt_daily_caught_eggs_table.ducks_in_hunt')}</th>
                        <th className={cn(st.td, st.th, st.screenshot)}>{t('hunt_daily_caught_eggs_table.cheats')}</th>
                        <th className={cn(st.td, st.th, st.screenshot)}>-</th>

                        <th className={cn(st.td, st.th)}>{t('hunt_daily_caught_eggs_table.referrer')}</th>
                        {showReferrer ? (
                            <th className={cn(st.td, st.th, st.screenshot)}>
                                {t('hunt_daily_caught_eggs_table.approve_referrer')}
                            </th>
                        ) : null}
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
                                {t('hunt_daily_caught_eggs_table.no_data_found')}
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
