import React, { useState } from 'react';
import { useRecoilValue } from 'recoil';

import Button from '$/components/common/Button';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import arSceneEventBus from './ARScene/ARSceneEventBus';
import { arSceneCanCaptureAtom } from '../state';

const ArSceneFooter = (): JSX.Element | null => {
    const [eggHasBeenCaptured, setEggHasBeenCaptured] = useState(false);
    const arSceneCanCapture = useRecoilValue(arSceneCanCaptureAtom);

    const onCaptureClick = useEffectiveCallback(() => {
        arSceneEventBus.emit('EGG_CAPTURED_ANIMATION_START');
        setEggHasBeenCaptured(true);
    });

    if (eggHasBeenCaptured) {
        return null;
    }

    return (
        <Button color="yellow" size="big" shape="round" onClick={onCaptureClick} disabled={!arSceneCanCapture}>
            Catch
        </Button>
    );
};

export default ArSceneFooter;
