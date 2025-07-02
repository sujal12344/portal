import { useTranslation } from 'react-i18next';

const Footer = (): JSX.Element => {
    const { t } = useTranslation('LandingMainPage');

    return (
        <div className="landing-page__footer footer landing-page-event">
            <div className="ui-container footer__container">
                <div className="footer__powered">{t('socials.powered')}</div>
                <div className="footer__policy">
                    <div className="footer__policy-item">
                        <a href="./docs/privacy_policy.pdf" target="_blank" rel="noreferrer noopener nofollow">
                            {t('socials.privacy_policy')}
                        </a>
                    </div>
                    <div className="footer__policy-item">
                        <a href="./docs/terms_of_use.pdf" target="_blank" rel="noreferrer noopener nofollow">
                            {t('socials.terms_of_use')}
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Footer;
