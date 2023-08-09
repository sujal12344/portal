import React from 'react';
import { generatePath } from 'react-router';
import { Trans } from 'react-i18next';

import { ROUTES } from '$/constants';
import guideIcon from '$/assets/svg/button-circles/guide.svg';
import marketplaceIcon from '$/assets/svg/button-circles/marketplace.svg';
import eggsIcon from '$/assets/svg/button-circles/eggs.svg';
import useAuth from '$/hooks/useAuth';
import useAppConfig from '$/hooks/useAppConfig';
import useDucksForBreeding from '$/hooks/duck/useDucksForBreeding';
import { WelcomeContent, WelcomeLink } from '$/components/WelcomeView';

const NoTurtles = (): JSX.Element => {
    const { userAddress: address } = useAuth();
    const BREEDING_GUIDE_LINK = useAppConfig('GUIDE_LINK', 'BREEDING');
    const { data: userDucks = [] } = useDucksForBreeding(address);

    const transKey = userDucks.length
        ? 'turtles_breeding.empty.title_not_enough_ducks'
        : 'turtles_breeding.empty.title_no_ducks';

    return (
        <WelcomeContent title={<Trans i18nKey={transKey} />}>
            <WelcomeLink
                color="violet"
                href={BREEDING_GUIDE_LINK}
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
        </WelcomeContent>
    );
};

export default NoTurtles;
