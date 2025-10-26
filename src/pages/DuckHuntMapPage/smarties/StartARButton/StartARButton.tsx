import { useRecoilValue, useSetRecoilState } from 'recoil';

import { requestDeviceOrientation } from '$/browser/permissions';
import Button from '$/components/common/Button';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import { arSceneOpenedAtom, eggIsNearAtom } from '../../state';
import st from './StartARButton.module.css';

const arCube = '/svg/ar-cube.svg';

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
            <img src={arCube} alt="AR Cube" />
        </Button>
    );
};

export default StartARButton;
