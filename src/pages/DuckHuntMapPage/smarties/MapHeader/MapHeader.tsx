import { RefObject, VFC } from 'react';

import { int, stringifyFloat } from '$shared/utils';
import { toEggs } from '$shared/domain/amounts';

import { ROUTES } from '$/constants';
import Button from '$/components/common/Button';
import HuntText from '$/components/duck-hunt/HuntText';
import Text from '$/components/common/Text';
import ProfileLink from '$/components/duck-hunt/ProfileLink';
import useAuth from '$/hooks/useAuth';
import useCurrentUserHuntStats from '$/hooks/hunt/useCurrentUserHuntStats';
import useHuntTheme from '$/hooks/themes/useHuntTheme';

import HalloweenSwitch from '../HalloweenSwitch';
import st from './MapHeader.module.scss';

interface Props {
    loginRef: RefObject<HTMLAnchorElement>;
    perDayRef: RefObject<HTMLLIElement>;
    capacityRef: RefObject<HTMLLIElement>;
    earnedRef: RefObject<HTMLLIElement>;
}

const brilliantImg = '/static/img/hunt/brilliant.png';
const pumpkinImg = '/static/img/hunt/pumpkin/golden.png';

const MapHeader: VFC<Props> = ({ loginRef, perDayRef, capacityRef, earnedRef }) => {
    const { data } = useCurrentUserHuntStats();
    const { value: theme } = useHuntTheme();
    const { isAuth } = useAuth();
    const iconImg = theme === 'halloween' ? pumpkinImg : brilliantImg;

    const {
        openedEggsLast24h = 0,
        totalOpened = 0,
        totalEarned = int(0),
        totalCapacity = 0,
        maxEggsPerDay = 0,
    } = data ?? {};

    return (
        <>
            <header className={st.container}>
                <ul className={st.data}>
                    <li className={st.dataItem} ref={perDayRef}>
                        <HuntText as="p" size="h5" className={st.value}>
                            {openedEggsLast24h}
                            <sup className={st.sup}>/{maxEggsPerDay}</sup>
                        </HuntText>
                        <Text as="p" color="yellow" size="xs" className={st.title}>
                            <img className={st.egg} src={iconImg} alt="" />
                            Daily limit
                        </Text>
                    </li>

                    <li className={st.dataItem} ref={capacityRef}>
                        <HuntText as="p" size="h5" className={st.value}>
                            {totalOpened}
                            <sup className={st.sup}>/{totalCapacity}</sup>
                        </HuntText>
                        <Text as="p" color="yellow" size="xs" className={st.title}>
                            <img className={st.egg} src={iconImg} alt="" />
                            Opened
                        </Text>
                    </li>

                    <li className={st.dataItem} ref={earnedRef}>
                        <HuntText as="p" size="h5" className={st.value}>
                            {stringifyFloat(toEggs(totalEarned), 4)}
                            <sup className={st.sup}>$SPICE</sup>
                        </HuntText>

                        <Text as="p" color="yellow" size="xs" className={st.title}>
                            Earned
                        </Text>
                    </li>
                </ul>

                {!isAuth && (
                    <Button
                        size="small"
                        ref={loginRef}
                        className={st.button}
                        href={`${ROUTES.LOGIN}?returnUrl=${ROUTES.HUNT_MAP}`}
                    >
                        Login
                    </Button>
                )}

                {isAuth && <ProfileLink ref={loginRef} />}
            </header>
            <HalloweenSwitch />
        </>
    );
};

export default MapHeader;
