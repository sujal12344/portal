import React, { useEffect } from 'react';
import { useSetRecoilState } from 'recoil';

import useAuth from '$/hooks/useAuth';

import { collectAtom, isVerifiedAtom, prizeAtom } from './state/participants';
import { useQrHuntContext } from './QrHuntContext';
import { useIsFinished } from './hooks';
import Intro from './components/Intro';
import FinishedPage from './FinishedPage';
import LandingTemplate from './LandingTemplate';

const MainPage = (): JSX.Element => {
    const { userAddress } = useAuth();
    const { service } = useQrHuntContext();
    const isFinished = useIsFinished();
    const setCount = useSetRecoilState(collectAtom);
    const setPrize = useSetRecoilState(prizeAtom);
    const setVerified = useSetRecoilState(isVerifiedAtom);

    useEffect(() => {
        service?.fetchParticipantInfo(userAddress).then(({ redeemedAmount, isVerified, prize, error }) => {
            if (error) {
                return;
            }

            setVerified(isVerified ?? false);
            setCount(redeemedAmount);
            if (prize) {
                setPrize(prize);
            }
        });
    }, [service, userAddress, setVerified, setCount, setPrize]);

    if (isFinished) {
        return <FinishedPage />;
    }

    return <LandingTemplate firstScreen={<Intro />} />;
};

export default MainPage;
