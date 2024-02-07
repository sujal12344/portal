import { useEffect, useMemo, useState } from 'react';
import { Trans } from 'react-i18next';
import { Input, FormGroup, Label } from 'reactstrap';
import { useHistory } from 'react-router';
import cn from 'classnames';
import dayjs from 'dayjs';
import { Link } from 'react-router-dom';

import { CheatReasonsEnum } from '$shared/types/hunt';

import Button from '$/components/common/Button';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useAuth from '$/hooks/useAuth';
import HuntDailyCaughtEggsTable from '$/components/admin/HuntDailyCaughtEggsTable';
import useCaughtEggsByPeriod, { caughtEggsByPeriodQueryKey } from '$/hooks/hunt/useCaughtEggsByPeriod';
import { DATE, ROUTES } from '$/constants';
import HuntCaughtEggsSearch from '$/components/admin/HuntCaughtEggsSearch';
import useBlockUser from '$/hooks/hunt/useBlockUser';
import BlockUserModal from '$/components/modals/BlockUserModal';
import { AdminUserWithEggs, EHuntEggRewardStatus } from '$/types/duck';
import useAdminSearchParams from '$/hooks/hunt/useAdminSearchParams';
import useHuntEggReward, { huntEggRewardQueryKey } from '$/hooks/hunt/useHuntEggReward';
import useUnblockUser from '$/hooks/hunt/useUnblockUser';
import useSubmitReward from '$/hooks/hunt/useSubmitReward';
import usePayReward from '$/hooks/hunt/usePayReward';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import SubmitRewardModal from '$/components/modals/SubmitRewardModal';
import PayRewardModal from '$/components/modals/PayRewardModal';

import st from './AdminHuntDashboardPage.module.css';

const AdminHuntDashboardPage = (): JSX.Element => {
    const { userAddress, requireSignature } = useAuth();
    const { date, setDate, addressId, deviceId, setAddressOrDeviceId } = useAdminSearchParams();
    const [selectedUser, setSelectedUser] = useState<AdminUserWithEggs | null>(null);
    const caughtEggsParams = useMemo(
        () => ({
            userAddressOrDeviceId: addressId ?? deviceId,
            from: date,
            to: dayjs(date).add(1, 'day').format(DATE),
        }),
        [addressId, date, deviceId],
    );

    const { data = [], isFetching } = useCaughtEggsByPeriod(caughtEggsParams);
    const { data: eggReward } = useHuntEggReward({ date });
    const { mutateAsync: blockUser } = useBlockUser();
    const { mutateAsync: unblockUser } = useUnblockUser();
    const { mutateAsync: submitReward } = useSubmitReward();
    const { mutateAsync: payReward } = usePayReward();

    const invalidateQueryCache = useInvalidateQueryCache(
        caughtEggsByPeriodQueryKey(caughtEggsParams),
        huntEggRewardQueryKey({ date }),
    );

    const [isOpen, setIsOpen] = useState(false);
    const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
    const [isPayModalOpen, setIsPayModalOpen] = useState(false);
    const history = useHistory();

    useEffect(() => {
        requireSignature();
    }, [requireSignature]);

    const onDateChange = useEffectiveCallback((e) => {
        const newDate = e.target.value;
        setDate(newDate);
        history.push({
            pathname: ROUTES.ADMIN_HUNT_DASHBOARD,
            search: `?date=${newDate}`,
        });
    });

    const onBlockUser = useEffectiveCallback((user: AdminUserWithEggs) => {
        setSelectedUser(user);
        setIsOpen(true);
    });

    const onUnblockUser = useEffectiveCallback(({ userAddress }) => {
        unblockUser({ date, userAddress }).then(() => invalidateQueryCache());
    });

    const onSubmitBlockUser = useEffectiveCallback(
        ({ user, reason }: { user: AdminUserWithEggs; reason: CheatReasonsEnum }) => {
            setIsOpen(false);
            blockUser({
                date,
                cheat: {
                    deviceId: user.receiverDeviceId,
                    userAddress: user.userAddress,
                    meta: {
                        adminUserAddress: userAddress,
                        createdAt: new Date(),
                    },
                    reason,
                },
            }).then(() => invalidateQueryCache());
        },
    );

    const onSubmitBtn = useEffectiveCallback(() => setIsSubmitModalOpen(true));
    const onPayBtn = useEffectiveCallback(() => setIsPayModalOpen(true));

    const onSubmit = useEffectiveCallback(() => {
        setIsSubmitModalOpen(false);
        submitReward({ date }).then(() => invalidateQueryCache());
    });

    const onPayClick = useEffectiveCallback(() => {
        setIsPayModalOpen(false);
        if (eggReward) {
            // eslint-disable-next-line no-underscore-dangle
            payReward({ huntEggRewardId: eggReward._id }).then(() => invalidateQueryCache());
        }
    });

    const blockedUsersCount = useMemo(
        () => eggReward?.cheats.reduce((set, cheat) => set.add(cheat.userAddress), new Set()).size ?? 0,
        [eggReward],
    );

    const submittedOrFailed =
        eggReward?.status &&
        [EHuntEggRewardStatus.Submitted, EHuntEggRewardStatus.FailedToPay].includes(eggReward?.status);

    const { totalReward, notBlockedUsesCount } = useMemo(
        () =>
            data.reduce(
                (acc, item) => {
                    if (item?.cheats?.[0]?.submittedCheatsCount || !item?.ducks?.[0]?.count) {
                        return acc;
                    }
                    return {
                        totalReward: acc.totalReward + item.reward,
                        notBlockedUsesCount: acc.notBlockedUsesCount + 1,
                    };
                },
                { totalReward: 0, notBlockedUsesCount: 0 },
            ),
        [data],
    );

    return (
        <div className={st.container}>
            <div className={st.topBarContainer}>
                <div className={st.topBar}>
                    <FormGroup disabled={isFetching}>
                        <Label for="dashboard-date-picker">
                            <Link to={`${ROUTES.ADMIN_HUNT_CALENDAR}?date=${date}`}>← Go to calendar</Link>
                        </Label>
                        <Input
                            className={cn(st.calendar, 'form-control')}
                            id="dashboard-date-picker"
                            name="date"
                            type="date"
                            value={date}
                            onChange={onDateChange}
                        />
                    </FormGroup>
                    <HuntCaughtEggsSearch onSearch={setAddressOrDeviceId} />

                    {!submittedOrFailed && (
                        <Button
                            className={cn(st.submitButton, 'card__button')}
                            disabled={isFetching || (eggReward && eggReward.status !== EHuntEggRewardStatus.Pending)}
                            onClick={onSubmitBtn}
                        >
                            <Trans i18nKey="admin_dashboard.buttons.submit" />
                        </Button>
                    )}

                    {submittedOrFailed && (
                        <Button
                            className={cn(st.payButton, 'card__button')}
                            onClick={onPayBtn}
                            color="rose"
                            disabled={isFetching}
                        >
                            <Trans i18nKey="admin_dashboard.buttons.pay" />
                        </Button>
                    )}
                </div>
                <div className={st.dataInfo}>
                    <span className={st.blockedUsersCount}>Blocked users - {blockedUsersCount}</span>
                    <span className={st.status}>{eggReward?.status}</span>
                    <span>Showing {data.length} entries</span>
                </div>
            </div>
            <BlockUserModal isOpen={isOpen} setIsOpen={setIsOpen} user={selectedUser} submit={onSubmitBlockUser} />
            <SubmitRewardModal
                isOpen={isSubmitModalOpen}
                setIsOpen={setIsSubmitModalOpen}
                eggReward={eggReward}
                submit={onSubmit}
            />
            <PayRewardModal
                isOpen={isPayModalOpen}
                setIsOpen={setIsPayModalOpen}
                eggReward={eggReward}
                submit={onPayClick}
                usersCount={notBlockedUsesCount}
                totalReward={totalReward}
            />

            <HuntDailyCaughtEggsTable
                date={date}
                data={data}
                isFetching={isFetching}
                eggReward={eggReward}
                onBlockUser={onBlockUser}
                onUnblockUser={onUnblockUser}
            />
        </div>
    );
};

export default AdminHuntDashboardPage;
