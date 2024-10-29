import { useRecoilValue } from 'recoil';

import { isAddress } from '$shared/domain/guards';
import { QR_HUNT_WIN_TYPE } from '$shared/enums';

import useAuth from '$/hooks/useAuth';

import LandingTemplate from './LandingTemplate';
import { Loose, NotParticipated } from './components/FailedScreen';
import Intro from './components/Intro';
import Win from './components/Win';
import { collectAtom, prizeAtom } from './state/participants';

const FinishedPage = (): JSX.Element => {
    const { userAddress } = useAuth();
    const count = useRecoilValue(collectAtom);
    const prize = useRecoilValue(prizeAtom);

    const isNotParticipated = count === 0;

    if (!isAddress(userAddress)) {
        return <LandingTemplate firstScreen={<Intro />} />;
    }

    if (isNotParticipated) {
        return <LandingTemplate firstScreen={<NotParticipated />} />;
    }

    if (!prize) {
        return <LandingTemplate firstScreen={<Intro />} />;
    }

    if (prize === QR_HUNT_WIN_TYPE.NONE) {
        return <LandingTemplate firstScreen={<Loose />} />;
    }

    return <LandingTemplate firstScreen={<Win />} />;
};

export default FinishedPage;
