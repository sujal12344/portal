import { useRef } from 'react';
import { useRecoilValue } from 'recoil';

import PageLoader from '$/components/common/PageLoader';
import HiddenBeautyView from '$/components/HiddenBeautyView';
import DuckHuntLayout from '$/components/layout/DuckHuntLayout';
import useSendHuntLocation from '$/hooks/hunt/useSendHuntLocation';
import useCurrentGeolocation from '$/hooks/useCurrentGeolocation';
import { useTurnOffIntercom } from '$/hooks/useTurnOffIntercom';
import useIsCollectiveFarm from '$/hooks/farms/useIsCollectiveFarm';
import useCheckLiveness from '$/hooks/hunt/useCheckLiveness';
import useFeatureFlag from '$/hooks/features/useFeatureFlag';
import VerificationDialog from '$/components/VerificationDialog';

import {
    arSceneOpenedAtom,
    nearestEggAtom,
    rewardAtom,
    rewardErrorAtom,
    mapLoadedAtom,
    isAccountBlockedAtom,
} from './state';
import useEggApproach from './hooks/useEggApproach';
import MapHeader from './smarties/MapHeader';
import MapFooter from './smarties/MapFooter';
import ARScene from './smarties/ARScene';
import ArSceneFooter from './smarties/ArSceneFooter';
import LocationRequiredText from './smarties/LocationRequiredText';
import WarningPopup from './smarties/WarningPopup';
import Reward from './smarties/Reward';
import Onboarding from './smarties/Onboarding';
import MapContent from './smarties/MapContent';
import BottomDialogs from './smarties/BottomDialogs';
import ErrorView from './smarties/ErrorView';

const DuckHuntMapContent = (): JSX.Element => {
    const isARSceneOpened = useRecoilValue(arSceneOpenedAtom);
    const isBlocked = useRecoilValue(isAccountBlockedAtom);
    const nearestEgg = useRecoilValue(nearestEggAtom);
    const reward = useRecoilValue(rewardAtom);
    const error = useRecoilValue(rewardErrorAtom);
    const isMapLoaded = useRecoilValue(mapLoadedAtom);
    const { status } = useCurrentGeolocation();
    const { isFetching, isCollectiveFarm } = useIsCollectiveFarm();
    useTurnOffIntercom();
    const isLivenessVerificationEnabled = useFeatureFlag('LIVENESS_VERIFICATION_ENABLED');
    const { data: liveness } = useCheckLiveness({ isLivenessVerificationEnabled });

    const loginRef = useRef(null);
    const perDayRef = useRef(null);
    const capacityRef = useRef(null);
    const earnedRef = useRef(null);

    useEggApproach();
    useSendHuntLocation();

    if (isLivenessVerificationEnabled && liveness?.status === 'failed' && !isARSceneOpened && !reward && !error) {
        return <VerificationDialog emoji={liveness.emoji} />;
    }

    if (isFetching) {
        return <PageLoader />;
    }

    if (isCollectiveFarm) {
        return (
            <HiddenBeautyView>
                <p>Collective farms are not allowed to play Duck Hunt</p>
            </HiddenBeautyView>
        );
    }

    if (isBlocked) {
        return (
            <HiddenBeautyView>
                <p>We’re sorry, but you might be a cheater</p>
            </HiddenBeautyView>
        );
    }

    return (
        <>
            <DuckHuntLayout
                header={
                    <MapHeader
                        loginRef={loginRef}
                        perDayRef={perDayRef}
                        capacityRef={capacityRef}
                        earnedRef={earnedRef}
                    />
                }
                footer={
                    <>
                        <MapFooter />
                        <BottomDialogs />
                    </>
                }
            >
                <MapContent />

                {status === 'disabled' && <LocationRequiredText />}

                <WarningPopup />
            </DuckHuntLayout>

            {isARSceneOpened && nearestEgg && (
                <DuckHuntLayout footer={<ArSceneFooter />}>
                    <ARScene egg={nearestEgg} />
                </DuckHuntLayout>
            )}

            {error && <ErrorView />}
            {reward && <Reward />}

            <Onboarding
                canShow={isMapLoaded}
                loginRef={loginRef}
                perDayRef={perDayRef}
                capacityRef={capacityRef}
                earnedRef={earnedRef}
            />
        </>
    );
};

export default DuckHuntMapContent;
