import React from 'react';
import { useRecoilValue, useSetRecoilState } from 'recoil';

import Icon from '$/components/common/Icon';
import Button from '$/components/common/Button';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { requestDeviceOrientation } from '$/browser/permissions';
import arCube from '$/assets/sprite/ar-cube.svg';

import { arSceneOpenedAtom, eggIsNearAtom } from '../../state';
import st from './StartARButton.module.css';

const StartARButton = (): JSX.Element => {
    const isEggNear = useRecoilValue(eggIsNearAtom);
    const setIsARSceneOpened = useSetRecoilState(arSceneOpenedAtom);

    const clickHandler = useEffectiveCallback(async () => {
        if (!isEggNear) {
            return;
        }
        await requestDeviceOrientation();
        setIsARSceneOpened(true);
    });

    return (
        <Button color="yellow" shape="round" className={st.root} disabled={!isEggNear} onClick={clickHandler}>
            <Icon item={arCube} size="large" />
        </Button>
    );
};

export default StartARButton;
