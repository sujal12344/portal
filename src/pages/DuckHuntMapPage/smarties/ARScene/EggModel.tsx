import React, { MutableRefObject, useEffect, useRef, useState } from 'react';
import { AnimationMixer, type Group, LoopOnce, Vector3 } from 'three';

import { useFrame, useLoader, useThree } from '@react-three/fiber';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';

import type { HuntEgg, HuntReward } from '$shared/types';
import { sleep } from '$shared/utils';

import FrustumCheck from './FrustumCheck';
import arSceneEventBus from './ARSceneEventBus';

const eggModelScale = new Vector3(1, 1, 1);

interface Props {
    egg: HuntEgg;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    threexRef: MutableRefObject<any>;
    onCapture: (image: string) => Promise<HuntReward | void>;
    changeCaptureAbility?: (canCapture: boolean) => void;
}

const EggModel = ({ egg, threexRef, onCapture, changeCaptureAbility }: Props): JSX.Element => {
    const { camera, gl } = useThree();
    const mixerRef = useRef<AnimationMixer>();
    const eggGroupRef = useRef<Group>(null);
    const eggLocation = useRef<[number, number]>();
    const glRef = useRef(gl);
    const { scene, animations } = useLoader(GLTFLoader, '/ARScene/egg.gltf');
    const [isEggAnimationPlaying, setIsEggAnimationPlaying] = useState(false);

    eggLocation.current = egg.location;
    glRef.current = gl;

    useEffect(() => {
        if (!scene) {
            return;
        }
        const mixer = new AnimationMixer(scene);
        animations.forEach((animation) => {
            const clipAction = mixer.clipAction(animation);
            clipAction.setLoop(LoopOnce, 0);
            clipAction.reset().play();
        });

        mixer.update(0);

        mixerRef.current = mixer;
    }, [scene, animations]);

    useEffect(
        () =>
            arSceneEventBus.on('EGG_CAPTURED_ANIMATION_START', async () => {
                const image = glRef.current.domElement.toDataURL('image/jpeg', 0.2);

                const reward = await onCapture(image);
                if (!reward) {
                    return null;
                }
                setIsEggAnimationPlaying(true);
                await sleep(3000);
                arSceneEventBus.emit('EGG_CAPTURED_ANIMATION_END', reward);
            }),
        [glRef, onCapture],
    );

    useEffect(() => {
        if (!threexRef.current) return;

        return arSceneEventBus.on('GPS_UPDATED', () => {
            const eggGroup = eggGroupRef.current;
            if (!eggGroup) {
                throw new Error('undefined eggGroup');
            }
            const [pointLong, pointLat] = eggLocation.current ?? [];
            threexRef.current.setWorldPosition(eggGroup, pointLong, pointLat);
            arSceneEventBus.emit('DEBUG', {
                distance: camera.position.clone().sub(eggGroup.position).length(),
            });
        });
    }, [threexRef, eggGroupRef, camera]);

    useFrame((state, delta) => {
        eggGroupRef?.current?.rotation?.set(0, Math.PI / 2, 0);

        if (isEggAnimationPlaying) {
            mixerRef.current?.update(delta);
        }
    });

    return (
        <group ref={eggGroupRef} scale={eggModelScale}>
            {changeCaptureAbility && <FrustumCheck objectRef={eggGroupRef} onChange={changeCaptureAbility} />}
            <primitive object={scene} />
        </group>
    );
};

export default EggModel;
