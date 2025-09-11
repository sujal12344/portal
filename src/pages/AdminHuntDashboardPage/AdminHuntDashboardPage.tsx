import cn from 'classnames';
import dayjs from 'dayjs';
import { useEffect, useMemo, useState } from 'react';
import { formatInCalendarTZ } from '$/utils/timezone';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { FormGroup, Input, Label } from 'reactstrap';

import { CheatReasonsEnum, CheatReasonsEsEnum, CheatReasonsRuEnum } from '$shared/types/hunt';

import HuntCaughtEggsSearch from '$/components/admin/HuntCaughtEggsSearch';
import HuntDailyCaughtEggsTable from '$/components/admin/HuntDailyCaughtEggsTable';
import Button from '$/components/common/Button';
import BlockUserModal from '$/components/modals/BlockUserModal';
import PayRewardModal from '$/components/modals/PayRewardModal';
import SubmitRewardModal from '$/components/modals/SubmitRewardModal';
import { DATE, ROUTES } from '$/constants';
import useAdminSearchParams from '$/hooks/hunt/useAdminSearchParams';
import useBlockUser from '$/hooks/hunt/useBlockUser';
import useCaughtEggsByPeriod, { caughtEggsByPeriodQueryKey } from '$/hooks/hunt/useCaughtEggsByPeriod';
import useHuntEggReward, { huntEggRewardQueryKey } from '$/hooks/hunt/useHuntEggReward';
import usePayReward from '$/hooks/hunt/usePayReward';
import useSubmitReward from '$/hooks/hunt/useSubmitReward';
import useUnblockUser from '$/hooks/hunt/useUnblockUser';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import { AdminUserWithEggs, EHuntEggRewardStatus } from '$/types/duck';

import st from './AdminHuntDashboardPage.module.css';

const AdminHuntDashboardPage = (): JSX.Element => {
    const { userAddress, requireSignature } = useAuth();
    const { t } = useTranslation('AdminPages');
    const { date, setDate, addressId, deviceId, setAddressOrDeviceId } = useAdminSearchParams();
    const [selectedUser, setSelectedUser] = useState<AdminUserWithEggs | null>(null);
    const caughtEggsParams = useMemo(() => {
        // Ensure dates are in the correct timezone for the API
        const fromDate = formatInCalendarTZ(date, DATE);
        const toDate = formatInCalendarTZ(dayjs(date).add(1, 'day').toDate(), DATE);

        return {
            userAddressOrDeviceId: addressId ?? deviceId,
            from: fromDate,
            to: toDate,
        };
    }, [addressId, date, deviceId]);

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
    const navigate = useNavigate();

    useEffect(() => {
        requireSignature();
    }, [requireSignature]);

    const onDateChange = useEffectiveCallback((e) => {
        const newDate = e.target.value;
        setDate(newDate);
        navigate({
            pathname: ROUTES.ADMIN_HUNT_DASHBOARD,
            search: `?date=${newDate}`,
        });
    });

    const onBlockUser = useEffectiveCallback((user: AdminUserWithEggs) => {
        setSelectedUser(user);
        setIsOpen(true);
    });

    const onUnblockUser = useEffectiveCallback(({ userAddress }) => {
        unblockUser({ date, userAddress }).then(async () => invalidateQueryCache());
    });

    const onSubmitBlockUser = useEffectiveCallback(
        ({
            user,
            reason,
        }: {
            user: AdminUserWithEggs;
            reason: CheatReasonsEnum | CheatReasonsEsEnum | CheatReasonsRuEnum;
        }) => {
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
            }).then(async () => invalidateQueryCache());
        },
    );

    const onSubmitBtn = useEffectiveCallback(() => setIsSubmitModalOpen(true));
    const onPayBtn = useEffectiveCallback(() => setIsPayModalOpen(true));

    const onSubmit = useEffectiveCallback(() => {
        setIsSubmitModalOpen(false);
        submitReward({ date }).then(async () => invalidateQueryCache());
    });

    const onPayClick = useEffectiveCallback(() => {
        setIsPayModalOpen(false);
        if (eggReward) {
            payReward({ huntEggRewardId: eggReward._id }).then(async () => invalidateQueryCache());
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
                            <Link to={`${ROUTES.ADMIN_HUNT_CALENDAR}?date=${date}`}>← {t('go_to_calendar')}</Link>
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
                            disabled={isFetching || (!!eggReward && eggReward.status !== EHuntEggRewardStatus.Pending)}
                            onClick={onSubmitBtn}
                        >
                            {t('buttons.submit')}
                        </Button>
                    )}

                    {submittedOrFailed && (
                        <Button
                            className={cn(st.payButton, 'card__button')}
                            onClick={onPayBtn}
                            color="rose"
                            disabled={isFetching}
                        >
                            {t('buttons.pay')}
                        </Button>
                    )}
                </div>
                <div className={st.dataInfo}>
                    <span className={st.blockedUsersCount}>
                        {t('blocked_users')} {blockedUsersCount}
                    </span>
                    <span className={st.status}>{eggReward?.status}</span>
                    <span>
                        {t('showing')} {data.length} {t('entries')}
                    </span>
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
