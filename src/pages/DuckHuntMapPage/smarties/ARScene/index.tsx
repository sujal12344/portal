import { createRef, memo, Suspense, useEffect, useRef } from 'react';
import { useSetRecoilState } from 'recoil';

import { Canvas } from '@react-three/fiber';

import type { HuntEgg } from '$shared/types';
import { isDevEnv } from '$shared/utils';

import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import duckHuntService from '$/services/api/duck-hunt';
import loggerService from '$/services/LoggerService';

import { arSceneCanCaptureAtom, arSceneOpenedAtom, nearestEggAtom, rewardAtom, rewardErrorAtom } from '../../state';
import classes from './ARScene.module.scss';
import arSceneEventBus from './ARSceneEventBus';
import Debug from './Debug';
import EggModel from './EggModel';
import LocationBasedAR from './LocationBasedAR';

interface Props {
    egg: HuntEgg;
}

const ARScene = ({ egg }: Props): JSX.Element => {
    const { userAddress, signature } = useAuth();
    const threexRef = useRef();
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const arVideoRef = createRef<HTMLVideoElement>();
    const setReward = useSetRecoilState(rewardAtom);
    const setIsARSceneOpened = useSetRecoilState(arSceneOpenedAtom);
    const setNearestEgg = useSetRecoilState(nearestEggAtom);
    const setArSceneCanCaptureAtom = useSetRecoilState(arSceneCanCaptureAtom);
    const setError = useSetRecoilState(rewardErrorAtom);
    console.log('ARScene component rendered'); // Debugging line to check if the component is rendering
    const {
        id: eggId,
        location: [pointLong, pointLat],
        realLocation: [longitude, latitude] = [], // Will be available after rope
    } = egg;

    const handleError = useEffectiveCallback((error: Error) => {
        setError(error);
        setNearestEgg(null);
        setIsARSceneOpened(false);
    });

    const openEgg = useEffectiveCallback(async (image: string) =>
        duckHuntService
            .sendScreenshot({ address: userAddress, eggId, image, signature })
            .then(async () =>
                duckHuntService
                    .openGoldenEgg({
                        eggId,
                        address: userAddress,
                        location: { lat: latitude || pointLat, lng: longitude || pointLong },
                        signature,
                    })
                    .catch((e) => {
                        handleError(e?.response?.data || e);
                        loggerService.captureException(e);
                    }),
            )
            .catch((e) => {
                handleError(e?.response?.data || e);
                loggerService.captureException(e);
            }),
    );
    console.log('ARScene component state initialized'); // Debugging line to check if the state is initialized
    useEffect(() => arSceneEventBus.on('EGG_CAPTURED_ANIMATION_END', setReward), [setReward]);

    return (
        <div className={classes.root}>
            <video ref={arVideoRef} muted autoPlay playsInline style={{ display: 'none' }} />
            {isDevEnv() && <Debug />}
            <Canvas ref={canvasRef} className={classes.canvas} gl={{ preserveDrawingBuffer: true }}>
                <LocationBasedAR arVideoRef={arVideoRef} threexRef={threexRef} onError={handleError} />
                <hemisphereLight color="#fff" intensity={2} />
                <Suspense fallback={null}>
                    <EggModel
                        egg={egg}
                        threexRef={threexRef}
                        onCapture={openEgg}
                        changeCaptureAbility={setArSceneCanCaptureAtom}
                    />
                </Suspense>
            </Canvas>
        </div>
    );
};

export default memo(ARScene);
