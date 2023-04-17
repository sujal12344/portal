import cn from 'classnames';

import commonSt from '../../LandingQrHunt.module.scss';
import st from './Footer.module.scss';

const Footer = (): JSX.Element => (
    <footer className={cn(commonSt.section, st.section)}>
        <p className={st.text}>This website is for information purposes only.</p>

        <p className={st.text}>
            By participating in the Waves Ducks Hunt Raffle, you understand and agree to be bound by the{' '}
            <a className={st.link} href="/docs/terms_of_use.pdf">
                General terms of use
            </a>{' '}
            of Waves Ducks Game and{' '}
            <a className={st.link} href="/docs/privacy_policy.pdf">
                Privacy Policy
            </a>
            .
        </p>

        <p className={st.text}>
            You understand that Waves Ducks Hunt Raffle is an online Round of the Waves Ducks Game thanks to which you
            can win a virtual item in the form of an NFT-token with an image of a Duck for further participation in the
            Waves Ducks Game. Your participation in the Waves Ducks Hunt Raffle does not mean your win.
        </p>

        <address className={st.author}>Powered by Waves Blockchain</address>
    </footer>
);

export default Footer;
