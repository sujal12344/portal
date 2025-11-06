import { Trans } from 'react-i18next';
import { generatePath } from 'react-router';

import { WelcomeContent } from '$/components/WelcomeView';
import WelcomeLink from '$/components/WelcomeView/WelcomeLink';
import { WELCOME_ICONS, WELCOME_LINK_COLORS, WELCOME_TRANSLATION_KEYS } from '$/components/WelcomeView/constants';
import Text from '$/components/common/Text';
import ROUTES from '$/constants/routes';

import Page from '../../components/Page';
import { useBuyWithCrypto } from '../../context';
import st from './SuccessPage.module.scss';

const SuccessPage = (): JSX.Element => {
    const { exchangeData } = useBuyWithCrypto();
    const { eggsCount } = exchangeData;

    return (
        <Page
            title={
                <Trans
                    i18nKey="steps.success.title"
                    components={{ green: <Text color="green" /> }}
                    values={{ eggsCount }}
                />
            }
        >
            <WelcomeContent className={st.links}>
                <WelcomeLink
                    href={generatePath(ROUTES.MARKETPLACE_OFFERS)}
                    title={WELCOME_TRANSLATION_KEYS.BUY}
                    icon={WELCOME_ICONS.MARKETPLACE}
                    color={WELCOME_LINK_COLORS.PINK}
                />
                <WelcomeLink
                    href={ROUTES.HATCH_DUCK}
                    title={WELCOME_TRANSLATION_KEYS.HATCH}
                    icon={WELCOME_ICONS.EGGS}
                    color={WELCOME_LINK_COLORS.YELLOW}
                />
            </WelcomeContent>
        </Page>
    );
};

export default SuccessPage;
