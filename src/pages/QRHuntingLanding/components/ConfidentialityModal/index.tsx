import { useCallback, useEffect, useState } from 'react';
import cn from 'classnames';

import { getPConfidentiality, setPConfidentiality } from '$/browser/localStorage';
import Button from '$/components/common/Button';

import st from './ConfidentialityModal.module.scss';

const OPENED_MODAL_SCROLL_HEIGHT = 500;

const ConfidentialityModal = (): JSX.Element => {
    const [isOpen, setOpen] = useState(!getPConfidentiality());

    const close = useCallback(() => {
        setOpen(false);
        setPConfidentiality();
    }, []);

    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > OPENED_MODAL_SCROLL_HEIGHT) {
                close();
                document.removeEventListener('scroll', handleScroll);
            }
        };

        document.addEventListener('scroll', handleScroll);

        return () => document.removeEventListener('scroll', handleScroll);
    }, [close]);

    return (
        <div className={cn(st.container, { [st.open]: isOpen })}>
            <p className={st.text}>
                The personal data we collect, and process are limited to information regarding our relationship. This
                includes email, WX address, mobile number.
            </p>

            <p className={st.text}>
                We collect personal data for only one purpose: when you have decided to take part in Waves Duck Hunt
                Raffle, one of the Waves Ducks social activities, and submit your application.
            </p>

            <p className={st.text}>
                We will eliminate all information you provide us after the Waves Duck Hunt Raffle ends.
            </p>

            <Button size="small" color="yellow" className={st.button} onClick={close}>
                Ok
            </Button>
        </div>
    );
};

export default ConfidentialityModal;
