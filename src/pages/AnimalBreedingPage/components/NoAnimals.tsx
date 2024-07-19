import React from 'react';
import { generatePath } from 'react-router';
import { Trans } from 'react-i18next';

import { BreedingLinks } from '$shared/utils/links';

import { ROUTES } from '$/constants';
import guideIcon from '$/assets/svg/button-circles/guide.svg';
import marketplaceIcon from '$/assets/svg/button-circles/marketplace.svg';
import eggsIcon from '$/assets/svg/button-circles/eggs.svg';
import useAuth from '$/hooks/useAuth';
// import useAppConfig from '$/hooks/useAppConfig';
import useDucksForBreeding from '$/hooks/duck/useDucksForBreeding';
import { WelcomeContent, WelcomeLink } from '$/components/WelcomeView';

const NoAnimals = (): JSX.Element => {
    const { userAddress: address } = useAuth();
    // const BREEDING_GUIDE_LINK = useAppConfig('GUIDE_LINK', 'BREEDING');
    const { data: userDucks = [] } = useDucksForBreeding(address);

    const transKey = userDucks.length ? 'breeding.empty.title_not_enough_ducks' : 'breeding.empty.title_no_ducks';

    return (
        <WelcomeContent title={<Trans i18nKey={transKey} />}>
            <WelcomeLink
                color="violet"
                href={BreedingLinks.HowToBreed}
                title="breeding.empty.guide"
                icon={guideIcon}
                external
            />
            <WelcomeLink
                color="pink"
                href={generatePath(ROUTES.MARKETPLACE_OFFERS)}
                title="breeding.empty.buy"
                icon={marketplaceIcon}
            />
            <WelcomeLink color="yellow" href={ROUTES.HATCH_DUCK} title="breeding.empty.hatch" icon={eggsIcon} />
            <WelcomeLink
                color="pink"
                href={ROUTES.BREEDING_CALCULATOR}
                title="breeding.empty.calculator"
                icon={eggsIcon}
            />
        </WelcomeContent>
    );
};

export default NoAnimals;
