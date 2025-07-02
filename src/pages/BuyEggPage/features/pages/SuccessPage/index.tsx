import { Trans } from 'react-i18next';
import { generatePath } from 'react-router';

import eggsIcon from '$/assets/svg/button-circles/eggs.svg';
import marketplaceIcon from '$/assets/svg/button-circles/marketplace.svg';
import { WelcomeContent } from '$/components/WelcomeView';
import WelcomeLink from '$/components/WelcomeView/WelcomeLink';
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
                    title="empty.buy"
                    ns="PortfolioPage"
                    icon={marketplaceIcon}
                    color="pink"
                />
                <WelcomeLink
                    href={ROUTES.HATCH_DUCK}
                    title="empty.hatch"
                    ns="PortfolioPage"
                    icon={eggsIcon}
                    color="yellow"
                />
            </WelcomeContent>
        </Page>
    );
};

export default SuccessPage;
