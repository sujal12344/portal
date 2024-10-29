import { useCallback, useState, VFC } from 'react';

import { getHuntWarningWasRead, setHuntWarningWasRead } from '$/browser/localStorage';
import Button from '$/components/common/Button';
import Checkbox from '$/components/common/Checkbox';
import Modal from '$/components/common/Modal';
import Text from '$/components/common/Text';
import Title from '$/components/common/Title';
import { useToggle } from '$/hooks/react';

import st from './WarningPopup.module.scss';

const WarningPopup: VFC = () => {
    const [isOpen, setOpen] = useState(!getHuntWarningWasRead());
    const [isAgree, toggle] = useToggle(false);

    const handleClick = useCallback(() => {
        setHuntWarningWasRead();
        setOpen(false);
    }, []);

    return (
        <Modal hideCloseButton isShown={isOpen} overlayClassName={st.overlay} className={st.modal} onClose={() => null}>
            <Title as="h2" size="h2">
                Safety warning
            </Title>

            <Text as="p" className={st.text}>
                When you&apos;re out and about playing make sure you&apos;re safe and stay aware of your surroundings.
                Do not play while driving or doing anything else that requires your full attention and respect private
                property.
            </Text>

            <Checkbox id="hunt-warning" checked={isAgree} onChange={toggle}>
                I have read the warning
            </Checkbox>

            <Button fluid size="medium" disabled={!isAgree} className={st.button} onClick={handleClick}>
                I Agree
            </Button>
        </Modal>
    );
};

export default WarningPopup;
