import { useSetRecoilState } from 'recoil';

import type { HuntEgg } from '$shared/types';

import useAppConfig from '$/hooks/useAppConfig';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useSelectedEgg from '$/hooks/hunt/useSelectedEgg';
import useHuntTheme from '$/hooks/themes/useHuntTheme';
import useIsEggFrozen from '$/hooks/hunt/useIsEggFrozen';
import useUserRange from '$/hooks/hunt/useUserRange';

import { currentBottomDialogAtom } from '../../../state';
import Egg from './Egg';
import PumpkinEgg from './PumpkinEgg';
import Halo from './Halo';

interface Props {
    egg: HuntEgg;
}

const ActiveEgg = ({ egg }: Props): JSX.Element => {
    const {
        own,
        isFromRentalDuck,
        farm,
        location: [longitude, latitude],
    } = egg;
    const { value: huntTheme } = useHuntTheme();
    const [selectedEgg, selectEgg] = useSelectedEgg();
    const setCurrentBottomDialog = useSetRecoilState(currentBottomDialogAtom);
    const range = useUserRange();
    const backupRange = useAppConfig('DUCK_HUNT', 'LOCATION_APPROXIMATION');
    const locationApproximation = range.data?.range ? range.data?.range : backupRange;
    const select = useEffectiveCallback(() => {
        selectEgg(egg.id);
        setCurrentBottomDialog('egg');
    });
    const deselect = useEffectiveCallback(() => {
        setCurrentBottomDialog(null);
        selectEgg(null);
    });
    const isFrozen = useIsEggFrozen(egg);

    return (
        <>
            {huntTheme === 'halloween' && (
                <PumpkinEgg own={own} latitude={latitude} longitude={longitude} onClick={select} onClose={deselect} />
            )}
            {huntTheme === 'default' && (
                <Egg
                    farm={farm}
                    isFromRentalDuck={isFromRentalDuck}
                    own={own}
                    latitude={latitude}
                    longitude={longitude}
                    onClick={select}
                    onClose={deselect}
                    isFrozen={isFrozen}
                />
            )}
            {selectedEgg?.id === egg.id && (
                <Halo radius={locationApproximation} latitude={latitude} longitude={longitude} />
            )}
        </>
    );
};

export default ActiveEgg;
