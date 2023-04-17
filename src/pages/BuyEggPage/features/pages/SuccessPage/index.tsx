import { Trans } from 'react-i18next';
import { generatePath } from 'react-router';

import ROUTES from '$/constants/routes';
import { WelcomeContent } from '$/components/WelcomeView';
import Text from '$/components/common/Text';
import marketplaceIcon from '$/assets/svg/button-circles/marketplace.svg';
import eggsIcon from '$/assets/svg/button-circles/eggs.svg';
import ducklingIcon from '$/assets/svg/button-circles/duckling.svg';
import WelcomeLink from '$/components/WelcomeView/WelcomeLink';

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
                    i18nKey="buy_egg.steps.success.title"
                    components={{ green: <Text color="green" /> }}
                    values={{ eggsCount }}
                />
            }
        >
            <WelcomeContent className={st.links}>
                <WelcomeLink
                    href={generatePath(ROUTES.MARKETPLACE_OFFERS)}
                    title="portfolio.empty.buy"
                    icon={marketplaceIcon}
                    color="pink"
                />
                <WelcomeLink href={ROUTES.HATCH_DUCK} title="portfolio.empty.hatch" icon={eggsIcon} color="yellow" />
                <WelcomeLink
                    href={ROUTES.HATCH_DUCKLING}
                    title="portfolio.empty.raise"
                    icon={ducklingIcon}
                    color="cyan"
                />
            </WelcomeContent>
        </Page>
    );
};

export default SuccessPage;
