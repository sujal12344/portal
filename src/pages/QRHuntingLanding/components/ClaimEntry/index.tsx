import { useRecoilValue, useSetRecoilState } from 'recoil';
import cn from 'classnames';
import { useSelector } from 'react-redux';

import { QR_HUNT_WIN_TYPE } from '$shared/enums';
import { isAddress } from '$shared/domain/guards';

import { useToggleState } from '$/hooks/utils';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import Button from '$/components/common/Button';
import { authAddressSelector } from '$/store/selectors';
import { ROUTES } from '$/constants';

import { collectAtom, isVerifiedAtom, prizeAtom } from '../../state/participants';
import { useIsFinished } from '../../hooks';
import { useQrHuntContext } from '../../QrHuntContext';
import PhoneForm from '../PhoneForm';
import Timer from './Timer';
import st from './ClaimEntry.module.scss';

const ClaimButton = (): JSX.Element => {
    const address = useSelector(authAddressSelector);
    const { mainPage, service } = useQrHuntContext();
    const isVerified = useRecoilValue(isVerifiedAtom);
    const setPrize = useSetRecoilState(prizeAtom);
    const [isOpenPhoneForm, openForm, closeForm] = useToggleState(false);

    const claimReward = useEffectiveCallback(() => {
        service?.redeemPrize(address).then(({ error, prize }) => {
            if (error) {
                return;
            }

            setPrize(prize ?? QR_HUNT_WIN_TYPE.NONE);
        });
    });

    if (!isAddress(address)) {
        return (
            <Button fluid className={st.button} href={`${ROUTES.LOGIN}?returnUrl=${mainPage}`}>
                Claim an entry
            </Button>
        );
    }

    if (!isVerified) {
        return (
            <>
                <Button fluid className={st.button} onClick={openForm}>
                    Claim reward
                </Button>
                <PhoneForm isOpen={isOpenPhoneForm} onClose={closeForm} />
            </>
        );
    }

    return (
        <Button fluid className={st.button} onClick={claimReward}>
            Claim reward
        </Button>
    );
};

const ClaimEntry = (): JSX.Element | null => {
    const { maxQrAmount } = useQrHuntContext();
    const isFinished = useIsFinished();
    const count = useRecoilValue(collectAtom);
    const prize = useRecoilValue(prizeAtom);

    if (isFinished && (count === 0 || prize !== null)) {
        return null;
    }

    return (
        <div className={cn(st.container)}>
            <article className={st.infoBlock}>
                <p className={st.title}>Found codes</p>

                <p className={st.value}>
                    {count} / {maxQrAmount}
                </p>
            </article>

            <article className={st.infoBlock}>
                <p className={st.title}>Hunt ends in</p>

                <p className={st.value}>
                    <Timer />
                </p>
            </article>

            {isFinished && (
                <div className={st.centerWrapper}>
                    <div className={st.buttonWrapper}>
                        <ClaimButton />
                    </div>
                </div>
            )}
        </div>
    );
};

export default ClaimEntry;
