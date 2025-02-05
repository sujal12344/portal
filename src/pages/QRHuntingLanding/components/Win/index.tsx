import cn from 'classnames';
import { useRecoilValue } from 'recoil';

import { QR_HUNT_WIN_TYPE } from '$shared/enums';

import Button from '$/components/common/Button';
import Text from '$/components/common/Text';
import Title from '$/components/common/Title';
import { ROUTES } from '$/constants';
import useAuth from '$/hooks/useAuth';
import getUrl from '$/utils/getUrl';

import commonSt from '../../LandingQrHunt.module.scss';
import { prizeAtom } from '../../state/participants';
import CardsList from '../CardsList';
import { dataMap } from './config';
import st from './Win.module.scss';

const ActionButton = (): JSX.Element | null => {
    const prize = useRecoilValue(prizeAtom);
    const { userAddress } = useAuth();

    if (!prize) {
        return null;
    }

    const isWide = dataMap[prize].cards.length > 1;

    if (prize === QR_HUNT_WIN_TYPE.FERTILE) {
        return (
            <Button color="yellow" href={ROUTES.HATCH_DUCK} className={cn(st.button, { [st.wide]: isWide })}>
                Go to incubator
            </Button>
        );
    }

    if (prize === QR_HUNT_WIN_TYPE.STERILE) {
        return null;
    }

    return (
        <Button
            color="yellow"
            href={getUrl(ROUTES.NEW_FARM, { address: userAddress, tab: 'all' })}
            className={cn(st.button, { [st.wide]: isWide })}
        >
            Go to my portfolio
        </Button>
    );
};

const Win = (): JSX.Element | null => {
    const prize = useRecoilValue(prizeAtom);

    if (!prize) {
        return null;
    }

    return (
        <section className={cn(commonSt.section, st.section)}>
            <Title className={cn(commonSt.title, st.title)}>You won!</Title>

            <Text as="p" className={st.subtitle}>
                {dataMap[prize].title}
            </Text>
            {dataMap[prize].subtitle && (
                <Text as="p" className={st.subtitle}>
                    {dataMap[prize].subtitle}
                </Text>
            )}

            <CardsList cards={dataMap[prize].cards} type={dataMap[prize].type} />

            <ActionButton />
        </section>
    );
};

export default Win;
