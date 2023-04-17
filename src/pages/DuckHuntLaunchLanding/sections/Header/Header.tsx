import { Trans } from 'react-i18next';

import Button from '$/components/common/Button';

import huntLogo from '../../assets/hunt-logo.svg';
import SUBMIT_LINK from '../../constants';
import st from './Header.module.css';

const Header = (): JSX.Element => (
    <header className={st.container}>
        <img className={st.img} src={huntLogo} alt="" />

        <Button fluid external size="medium" className={st.button} href={SUBMIT_LINK}>
            <Trans i18nKey="landing_hunt_launch.header.buttons.submit" />
        </Button>
    </header>
);

export default Header;
