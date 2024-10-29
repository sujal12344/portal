import cn from 'classnames';
import { useState } from 'react';
import { useSetRecoilState } from 'recoil';

import Button from '$/components/common/Button';
import PageLoader from '$/components/common/PageLoader';
import { useInputState, useSubmitOnEnterPress } from '$/hooks/form-elements';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useLockBodyScroll from '$/hooks/useLockBodyScroll';

import commonSt from '../../LandingQrHunt.module.scss';
import { useQrHuntContext } from '../../QrHuntContext';
import { isVerifiedAtom, prizeAtom } from '../../state/participants';
import Header from '../Header';
import st from './PhoneForm.module.scss';

interface Props {
    isOpen: boolean;
    onClose: () => void;
}

const PhoneForm = ({ isOpen, onClose }: Props): JSX.Element | null => {
    const { userAddress } = useAuth();
    const setPrize = useSetRecoilState(prizeAtom);
    const setVerified = useSetRecoilState(isVerifiedAtom);
    const { service } = useQrHuntContext();
    const [isVerificationStep, setVerificationStep] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [phoneNumber, handlePhoneNumberChange] = useInputState('+', (value, setState) => {
        setError('');
        setState(value);
    });
    const [verificationCode, handleVerificationCodeChange] = useInputState('', (value, setState) => {
        setError('');
        setState(value);
    });
    useLockBodyScroll(isOpen);

    const handleSavePhoneNumber = useEffectiveCallback(() => {
        setIsLoading(true);
        service
            ?.savePhoneNumber(userAddress, phoneNumber)
            .then(({ error }) => {
                if (!error) {
                    return setVerificationStep(true);
                }

                setError(error?.message ?? 'Unknown error');
            })
            .finally(() => setIsLoading(false));
    });

    const handleVerify = useEffectiveCallback(() => {
        setIsLoading(true);
        service
            ?.verifyCode(userAddress, phoneNumber, verificationCode)
            .then(({ prize, error }) => {
                if (!error) {
                    setPrize(prize);
                    setVerified(true);
                    return onClose();
                }

                setError(error?.message ?? 'Unknown error');
            })
            .finally(() => setIsLoading(false));
    });

    const handleReturn = useEffectiveCallback(() => setVerificationStep(false));
    const handleSaveOnEnterClick = useSubmitOnEnterPress(handleSavePhoneNumber);
    const handleVerifyOnEnterClick = useSubmitOnEnterPress(handleVerify);

    if (!isOpen) {
        return null;
    }

    if (isLoading) {
        return <PageLoader />;
    }

    if (isVerificationStep) {
        return (
            <div className={cn(commonSt.section, st.container)}>
                <Header />

                <button className={st.close} type="button" onClick={handleReturn}>
                    <img src="/img/icon-close-white.svg" alt="Close" />
                </button>

                <p className={st.text}>
                    Now you will receive an SMS code to the number you entered. Please enter this code in the field
                    below
                </p>

                {error && <p className={st.errorText}>{error}</p>}

                <div>
                    <input
                        className={st.input}
                        value={verificationCode}
                        onChange={handleVerificationCodeChange}
                        placeholder="000000"
                        onKeyPress={handleVerifyOnEnterClick}
                    />
                </div>

                <Button color="yellow" onClick={handleVerify} className={st.button}>
                    Verify phone number
                </Button>
            </div>
        );
    }

    return (
        <div className={cn(commonSt.section, st.container)}>
            <Header />

            <button className={st.close} type="button" onClick={onClose}>
                <img src="/img/icon-close-white.svg" alt="Close" />
            </button>

            <p className={st.text}>To claim your prize in a raffle, confirm your mobile number below</p>

            {error && <p className={st.errorText}>{error}</p>}

            <div>
                <input
                    className={st.input}
                    type="tel"
                    name="phone"
                    value={phoneNumber}
                    onChange={handlePhoneNumberChange}
                    placeholder="+1-000-000-00-00"
                    autoComplete="tel"
                    aria-autocomplete="list"
                    onKeyPress={handleSaveOnEnterClick}
                />
            </div>

            <Button color="yellow" onClick={handleSavePhoneNumber} className={st.button}>
                Claim reward
            </Button>
        </div>
    );
};

export default PhoneForm;
