import React from 'react';
import { useSetRecoilState } from 'recoil';

import { RopeStatusEnum } from '$shared/types/hunt';
import { toEggs, toEggsInt } from '$shared/domain/amounts';

import Timer, { TimeFormatsEnum } from '$/components/common/Timer';
import BottomDialog from '$/components/duck-hunt/BottomDialog';
import BottomDialogRow from '$/components/duck-hunt/BottomDialogRow';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useDistanceFromUser from '$/hooks/geolocations/useDistanceFromUser';
import BottomDialogButton from '$/components/duck-hunt/BottomDialogButton';
import useRopeEgg from '$/hooks/hunt/useRopeEgg';
import useSelectedEgg from '$/hooks/hunt/useSelectedEgg';
import Icon from '$/components/common/Icon';
import icoEgg from '$/assets/sprite/egg.svg';
import icoWaves from '$/assets/sprite/waves.svg';
import useDiscountedPrice from '$/hooks/balances/useDiscountedPrice';

import styles from './BottomDialogs.module.css';
import { currentBottomDialogAtom } from '../../state';

const getRopePrice = ({ discountedPrice, ropePrice, spentCoupons }) => {
    if (discountedPrice === 0) {
        return (
            <>
                <div>
                    Rope for {ropePrice} <Icon size="small" item={icoWaves} className={styles.icoWaves} />
                </div>
                <p className={styles.discount}>YOU SAVE {toEggs(spentCoupons).toFixed(2)}EGG!</p>
            </>
        );
    }
    return (
        <>
            <div>
                Rope for {toEggs(discountedPrice)}
                <Icon size="small" item={icoEgg} className={styles.icoEgg} /> + {ropePrice}
                <Icon size="small" item={icoWaves} className={styles.icoWaves} />
            </div>
            {!!spentCoupons && <p className={styles.discount}>YOU SAVE {toEggs(spentCoupons).toFixed(2)}EGG!</p>}
        </>
    );
};

const EggDialogContent = () => {
    const [selectedEgg] = useSelectedEgg();
    const { validTill, location: [lng, lat] = [0, 0], isFreeze } = selectedEgg ?? {};
    const { distance } = useDistanceFromUser({ lng, lat });
    const { ropeEgg, isRopeEnabled, ropeStatus, ropePrice = 0 } = useRopeEgg();
    const { discountedPrice, spentCoupons } = useDiscountedPrice(toEggsInt(ropePrice / 2));

    return (
        <>
            {isFreeze ? (
                <BottomDialogRow name="Frozen, will not disappear" value="" />
            ) : (
                <BottomDialogRow
                    name="Disappears in"
                    value={<Timer format={TimeFormatsEnum.HH_MM_SS} deadline={validTill} />}
                />
            )}

            <BottomDialogRow name="Distance" value={`~${Math.round(distance)}m`} />
            {isRopeEnabled && ropeStatus === RopeStatusEnum.Available && (
                <BottomDialogButton
                    title={getRopePrice({ discountedPrice, spentCoupons, ropePrice }) as unknown as string}
                    onClick={ropeEgg}
                />
            )}

            {isRopeEnabled && ropeStatus === RopeStatusEnum.ComeCloserToRope && (
                <BottomDialogButton title="Come closer to rope" disabled />
            )}
        </>
    );
};

const EggDialog = (): JSX.Element | null => {
    const setCurrentBottomDialog = useSetRecoilState(currentBottomDialogAtom);
    const [selectedEgg, setSelectedEggId] = useSelectedEgg();
    const close = useEffectiveCallback(() => {
        setCurrentBottomDialog(null);
        setSelectedEggId(null);
    });

    if (!selectedEgg) {
        return null;
    }

    const { own, isFromRentalDuck, farm } = selectedEgg;

    if (!own) {
        return (
            <BottomDialog
                title="Someone’s Egg"
                subtitle={farm ? `From '${farm.title}' Collective Farm` : ''}
                onClose={close}
            >
                <EggDialogContent />
            </BottomDialog>
        );
    }

    return (
        <BottomDialog title="Your Egg" subtitle={isFromRentalDuck ? 'From Rental Duck' : ''} onClose={close}>
            <EggDialogContent />
        </BottomDialog>
    );
};

export default EggDialog;
