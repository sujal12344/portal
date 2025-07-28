import cn from 'classnames';
import { useMemo } from 'react';
import { Trans } from 'react-i18next';
import { Link } from 'react-router-dom';

import { DECIMAL } from '$shared/constants';
import { CheatReasonsEnum, ICheatAdmin } from '$shared/types/hunt';

import Button from '$/components/common/Button';
import { ROUTES } from '$/constants';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useToggleAddressTrust from '$/hooks/users/useToggleAddressTrust';
import useToggleReferrerAddressTrust from '$/hooks/users/useToggleReferrerAddressTrust';
import { AdminHuntDailyCaughtEggsReward, AdminUserWithEggs, EHuntEggRewardStatus } from '$/types/duck';

import st from './HuntDailyCaughtEggsTableRow.module.css';

interface HuntDailyCaughtEggsTableRowProps {
    user: AdminUserWithEggs;
    index: number;
    eggReward: AdminHuntDailyCaughtEggsReward | undefined;
    date: string;
    onBlockUser: (user) => void;
    onUnblockUser: (user) => void;
    linkToPlayerInfo?: boolean;
    showReferrer: boolean;
}

const groupCheatsByReason = (cheats: ICheatAdmin[]) =>
    cheats[0]?.reasons.reduce(
        (acc, reason) => ({
            ...acc,
            [reason]: acc[reason] ? acc[reason] + 1 : 1,
        }),
        {} as { [key in CheatReasonsEnum]: number },
    );

const HuntDailyCaughtEggsTableRow = ({
    date,
    user,
    index,
    eggReward,
    onBlockUser,
    onUnblockUser,
    linkToPlayerInfo,
    showReferrer,
}: HuntDailyCaughtEggsTableRowProps): JSX.Element => {
    const cheats = useMemo(() => groupCheatsByReason(user.cheats), [user.cheats]);
    const isUserBlocked = useMemo(
        () => eggReward?.cheats?.some((cheat) => user.cheats?.[0]?.cheatIds?.some((id) => id === cheat._id)),
        [eggReward?.cheats, user],
    );
    const isSubmittedCheat = user.cheats?.[0]?.submittedCheatsCount > 0;
    const isUnknown = user.userAddress === 'unknown';

    const onBlock = useEffectiveCallback(() => onBlockUser(user));
    const onUnblock = useEffectiveCallback(() => onUnblockUser(user));

    const { mutateAsync: toggleAddressTrust } = useToggleAddressTrust(user.userAddress, {
        trustworthy: !user.trustworthy,
    });

    const { mutateAsync: toggleReferrerAddressTrust } =
        useToggleReferrerAddressTrust(user?.referrer ?? null, {
            trustworthy: !user?.referrerTrustworthy,
        }) ?? {};
    const name = user.name ?? user.nickname;

    const parentReferrer = user?.levelOneReference;
    const rewardReffer = user?.referrerRewardAmount ? user.referrerRewardAmount / DECIMAL.SPICE : 0;
    const parentReferrerPaymentAmount = parentReferrer ? rewardReffer * 0.05 : 0;

    const handleClickAddressTrust = (e: React.SyntheticEvent) => {
        e.preventDefault();
        toggleAddressTrust();
    };

    const handleClickReferrerAddressTrust = (e: React.SyntheticEvent) => {
        e.preventDefault();
        toggleAddressTrust();
    };

    return (
        <tr
            className={cn(st.tr, { [st.submittedCheat]: isSubmittedCheat, [st.trustworthy]: user.trustworthy })}
            key={`${user.userAddress}_${user.receiverDeviceId ?? ''}`}
        >
            <td className={st.td}>{index + 1}</td>
            <td className={st.td}>
                {isUnknown ? (
                    'Unknown Address'
                ) : (
                    <Link
                        to={
                            linkToPlayerInfo
                                ? `${ROUTES.ADMIN_HUNT_PLAYER}/?address=${user.userAddress}`
                                : `${ROUTES.ADMIN_HUNT_CAUGHT_EGGS}/?addressId=${user.userAddress}&date=${date}`
                        }
                    >
                        {name || user.userAddress}
                    </Link>
                )}
            </td>
            <td className={st.td}>
                <div>{user.count}</div>
            </td>
            <td className={st.td}>
                <div className={st.reward}>
                    {(user.reward / DECIMAL.SPICE).toFixed(4)} <span className={st.spice}>SPICE</span>
                </div>
            </td>
            <td className={st.td}>
                <div>{user?.ducks?.[0]?.count}</div>
            </td>
            <td className={st.td}>
                <div>
                    {user?.cheats.length > 0 ? (
                        <div className={st.danger}>
                            {Object.keys(cheats).map((key) => (
                                <div key={key}>{`${key} - ${cheats[key]}`}</div>
                            ))}
                        </div>
                    ) : (
                        <div>-</div>
                    )}
                </div>
            </td>
            <td className={st.td}>
                {(!eggReward || eggReward?.status === EHuntEggRewardStatus.Pending) &&
                    !isSubmittedCheat &&
                    !isUnknown &&
                    !linkToPlayerInfo && (
                        <div className={st.buttons}>
                            <Button className={st.blockButton} color="rose" onClick={onBlock}>
                                <Trans i18nKey="admin_dashboard.buttons.block" />
                            </Button>
                            {!!user.cheats.length && isUserBlocked && (
                                <Button color="yellow" onClick={onUnblock}>
                                    <Trans i18nKey="admin_dashboard.buttons.unblock" />
                                </Button>
                            )}
                            {user.trustworthy ? (
                                <Button color="darkGray" onClick={handleClickAddressTrust}>
                                    Distrust
                                </Button>
                            ) : (
                                <Button color="green" onClick={handleClickAddressTrust}>
                                    Trust
                                </Button>
                            )}
                        </div>
                    )}
            </td>

            <td className={st.td}>
                {!user.referrer ? (
                    'No Referrer'
                ) : (
                    <ul className={st.list}>
                        <li>
                            Referrer:{' '}
                            <Link
                                to={
                                    linkToPlayerInfo
                                        ? `${ROUTES.ADMIN_HUNT_PLAYER}/?address=${user.referrer}`
                                        : `${ROUTES.ADMIN_HUNT_CAUGHT_EGGS}/?addressId=${user.referrer}&date=${date}`
                                }
                            >
                                {user.referrer}
                            </Link>
                        </li>
                        <li>
                            Reward:{' '}
                            {parentReferrer
                                ? ((rewardReffer - parentReferrerPaymentAmount) / DECIMAL.SPICE).toFixed(4)
                                : (rewardReffer / DECIMAL.SPICE).toFixed(4)}{' '}
                            <span className={st.spice}>SPICE</span>{' '}
                        </li>
                        {parentReferrer ? (
                            <>
                                <li>
                                    Parent Referrer:{' '}
                                    <Link
                                        to={
                                            linkToPlayerInfo
                                                ? `${ROUTES.ADMIN_HUNT_PLAYER}/?address=${parentReferrer}`
                                                : `${ROUTES.ADMIN_HUNT_CAUGHT_EGGS}/?addressId=${parentReferrer}&date=${date}`
                                        }
                                    >
                                        {parentReferrer}
                                    </Link>
                                </li>
                                <li>
                                    Parent Referrer Payment: {parentReferrerPaymentAmount.toFixed(6)}{' '}
                                    <span className={st.spice}>SPICE</span>
                                </li>{' '}
                            </>
                        ) : null}
                    </ul>
                )}
            </td>
            {showReferrer ? (
                <>
                    <td className={st.td}>
                        {(!eggReward || eggReward?.status === EHuntEggRewardStatus.Pending) &&
                            !isSubmittedCheat &&
                            !isUnknown &&
                            !linkToPlayerInfo && (
                                <div className={st.buttons}>
                                    {user.referrerTrustworthy ? (
                                        <Button color="darkGray" onClick={handleClickReferrerAddressTrust}>
                                            Distrust
                                        </Button>
                                    ) : (
                                        <Button color="green" onClick={handleClickReferrerAddressTrust}>
                                            Trust
                                        </Button>
                                    )}
                                </div>
                            )}
                    </td>{' '}
                </>
            ) : null}
        </tr>
    );
};

export default HuntDailyCaughtEggsTableRow;
