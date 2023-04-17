import React, { useEffect, useState } from 'react';
import { useSetRecoilState } from 'recoil';
import { useParams } from 'react-router-dom';

import { QR_HUNT_ERROR_CODE } from '$shared/enums';

import { APP_URL } from '$/constants';
import useAuth from '$/hooks/useAuth';
import PageLoader from '$/components/common/PageLoader';

import { IncorrectLink, AlreadyRedeemed } from './components/FailedScreen';
import Intro from './components/Intro';
import { collectAtom } from './state/participants';
import { useIsFinished } from './hooks';
import { useQrHuntContext } from './QrHuntContext';
import LandingTemplate from './LandingTemplate';
import FinishedPage from './FinishedPage';

const CodeRedeemPage = (): JSX.Element => {
    const { userAddress } = useAuth();
    const { code } = useParams<Record<string, string>>();
    const { mainPage, service } = useQrHuntContext();
    const isFinished = useIsFinished();
    const [errorCode, setErrorCode] = useState<QR_HUNT_ERROR_CODE>();
    const [isLoading, setLoading] = useState(true);
    const setCount = useSetRecoilState(collectAtom);

    useEffect(() => {
        if (isFinished) {
            window.history.replaceState({}, '', `${APP_URL}${mainPage}`);
            return setLoading(false);
        }

        setLoading(true);
        service
            ?.redeemCode(code, userAddress)
            .then(({ redeemedAmount, error }) => {
                if (error) {
                    const { code } = error;
                    setErrorCode(code);
                }
                setCount(redeemedAmount);
            })
            .finally(() => {
                window.history.replaceState({}, '', `${APP_URL}${mainPage}`);
                setLoading(false);
            });
    }, [service, isFinished, code, mainPage, userAddress, setCount]);

    if (isLoading) {
        return <PageLoader />;
    }

    if (isFinished) {
        return <FinishedPage />;
    }

    if (errorCode === QR_HUNT_ERROR_CODE.CODE_REDEEMED) {
        return <LandingTemplate firstScreen={<AlreadyRedeemed />} />;
    }

    if (errorCode === QR_HUNT_ERROR_CODE.WRONG_CODE) {
        return <LandingTemplate firstScreen={<IncorrectLink />} />;
    }

    return <LandingTemplate firstScreen={<Intro isFoundNewQrCode />} />;
};

export default CodeRedeemPage;
