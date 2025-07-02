import { useTranslation } from 'react-i18next';

import ExternalLink from '$/components/common/ExternalLink';

import st from '../HatchPage.module.scss';

type IntroductionTextProps = {
    Texts: () => JSX.Element;
    links: Array<{ title: string; url: string }>;
    Buttons: () => JSX.Element;
};

const IntroductionText = ({ Texts, links, Buttons }: IntroductionTextProps): JSX.Element => {
    const { t } = useTranslation('HatchPage');

    return (
        <>
            <div className={st.block}>
                <Texts />
                <div className={st.links}>
                    {links.map(({ title, url }) => (
                        <ExternalLink href={url} key={title}>
                            {t(title)}
                        </ExternalLink>
                    ))}
                </div>
            </div>
            <div className={st.buttonLayout}>
                <Buttons />
            </div>
        </>
    );
};
export default IntroductionText;
