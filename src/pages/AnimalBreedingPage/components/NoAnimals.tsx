import { Trans } from 'react-i18next';
import { generatePath } from 'react-router';

import { BreedingLinks } from '$shared/utils/links';

import eggsIcon from '$/assets/svg/button-circles/eggs.svg';
import guideIcon from '$/assets/svg/button-circles/guide.svg';
import marketplaceIcon from '$/assets/svg/button-circles/marketplace.svg';
import { ROUTES } from '$/constants';
import useAuth from '$/hooks/useAuth';
// import useAppConfig from '$/hooks/useAppConfig';
import { WelcomeContent, WelcomeLink } from '$/components/WelcomeView';
import useDucksForBreeding from '$/hooks/duck/useDucksForBreeding';

const NoAnimals = (): JSX.Element => {
    const { userAddress: address } = useAuth();
    // const BREEDING_GUIDE_LINK = useAppConfig('GUIDE_LINK', 'BREEDING');
    const { data: userDucks = [] } = useDucksForBreeding(address);

    const transKey = userDucks.length ? 'empty.title_not_enough_ducks' : 'empty.title_no_ducks';

    return (
        <WelcomeContent title={<Trans i18nKey={transKey} ns="AnimalBreedingPage" />}>
            <WelcomeLink
                color="violet"
                href={BreedingLinks.HowToBreed}
                title="empty.guide"
                ns="PortfolioPage"
                icon={guideIcon}
                external
            />
            <WelcomeLink
                color="pink"
                href={generatePath(ROUTES.MARKETPLACE_OFFERS)}
                title="empty.buy"
                icon={marketplaceIcon}
                ns="PortfolioPage"
            />
            <WelcomeLink
                color="yellow"
                href={ROUTES.HATCH_DUCK}
                title="empty.hatch"
                icon={eggsIcon}
                ns="PortfolioPage"
            />
            <WelcomeLink
                color="pink"
                href={ROUTES.BREEDING_CALCULATOR}
                title="empty.calculator"
                icon={eggsIcon}
                ns="PortfolioPage"
            />
        </WelcomeContent>
    );
};

export default NoAnimals;
