import React from 'react';
import { generatePath } from 'react-router';
import { Trans } from 'react-i18next';

import { TurtleBreedingLinks } from '$shared/utils/links';

import { ROUTES } from '$/constants';
import guideIcon from '$/assets/svg/button-circles/guide.svg';
import marketplaceIcon from '$/assets/svg/button-circles/marketplace.svg';
import eggsIcon from '$/assets/svg/button-circles/eggs.svg';
import useAuth from '$/hooks/useAuth';
import useDucksForBreeding from '$/hooks/duck/useDucksForBreeding';
import { WelcomeContent, WelcomeLink } from '$/components/WelcomeView';

const NoTurtles = (): JSX.Element => {
    const { userAddress: address } = useAuth();
    const { data: userDucks = [] } = useDucksForBreeding(address);

    const transKey = userDucks.length
        ? 'turtles_breeding.empty.title_not_enough_ducks'
        : 'turtles_breeding.empty.title_no_ducks';

    return (
        <WelcomeContent title={<Trans i18nKey={transKey} />}>
            <WelcomeLink
                color="violet"
                href={TurtleBreedingLinks.HowToBreed}
                title="turtles_breeding.empty.guide"
                icon={guideIcon}
                external
            />
            <WelcomeLink
                color="pink"
                href={generatePath(ROUTES.MARKETPLACE_OFFERS)}
                title="turtles_breeding.empty.buy"
                icon={marketplaceIcon}
            />
            <WelcomeLink
                color="yellow"
                href={ROUTES.HATCH_TURTLE}
                title="turtles_breeding.empty.hatch"
                icon={eggsIcon}
            />
            <WelcomeLink
                color="pink"
                href={ROUTES.BREEDING_CALCULATOR}
                title="breeding.empty.calculator"
                icon={eggsIcon}
            />
        </WelcomeContent>
    );
};

export default NoTurtles;
