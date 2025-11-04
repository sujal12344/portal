import { Trans } from 'react-i18next';
import { generatePath } from 'react-router';

import { BreedingLinks } from '$shared/utils/links';

import { ROUTES } from '$/constants';
import useAuth from '$/hooks/useAuth';
// import useAppConfig from '$/hooks/useAppConfig';
import { WelcomeContent, WelcomeLink } from '$/components/WelcomeView';
import { WELCOME_ICONS, WELCOME_LINK_COLORS, WELCOME_TRANSLATION_KEYS } from '$/components/WelcomeView/constants';
import useDucksForBreeding from '$/hooks/duck/useDucksForBreeding';

const NoAnimals = (): JSX.Element => {
    const { userAddress: address } = useAuth();
    // const BREEDING_GUIDE_LINK = useAppConfig('GUIDE_LINK', 'BREEDING');
    const { data: userDucks = [] } = useDucksForBreeding(address);

    const transKey = userDucks.length ? 'empty.title_not_enough_ducks' : 'empty.title_no_ducks';

    return (
        <WelcomeContent title={<Trans i18nKey={transKey} ns="AnimalBreedingPage" />}>
            <WelcomeLink
                color={WELCOME_LINK_COLORS.VIOLET}
                href={BreedingLinks.HowToBreed}
                title={WELCOME_TRANSLATION_KEYS.GUIDE}
                icon={WELCOME_ICONS.GUIDE}
                external
            />
            <WelcomeLink
                color={WELCOME_LINK_COLORS.PINK}
                href={generatePath(ROUTES.MARKETPLACE_OFFERS)}
                title={WELCOME_TRANSLATION_KEYS.BUY}
                icon={WELCOME_ICONS.MARKETPLACE}
            />
            <WelcomeLink
                color={WELCOME_LINK_COLORS.YELLOW}
                href={ROUTES.HATCH_DUCK}
                title={WELCOME_TRANSLATION_KEYS.HATCH}
                icon={WELCOME_ICONS.EGGS}
            />
            <WelcomeLink
                color={WELCOME_LINK_COLORS.PINK}
                href={ROUTES.BREEDING_CALCULATOR}
                title={WELCOME_TRANSLATION_KEYS.CALCULATOR}
                icon={WELCOME_ICONS.EGGS}
            />
        </WelcomeContent>
    );
};

export default NoAnimals;
