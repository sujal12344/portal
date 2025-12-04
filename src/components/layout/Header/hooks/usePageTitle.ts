import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';

import { ROUTES } from '$/constants';

const TITLES = {
    [ROUTES.NEW_FARM]: 'header.farm',
    [ROUTES.MARKETPLACE_OFFERS]: 'header.marketplace',
    [ROUTES.MARKETPLACE_BIDS]: 'header.my_bids',
    [ROUTES.HATCH_DUCK]: 'header.hatch_duck',
    [ROUTES.HATCH_TURTLE]: 'header.hatch_turtle',
    [ROUTES.HATCH_CANINE]: 'header.hatch_canine',
    [ROUTES.HATCH_FELINE]: 'header.hatch_feline',
    [ROUTES.HATCH_EAGLE]: 'header.hatch_eagle',
    [ROUTES.HATCH_BULL]: 'header.hatch_bull',
    [ROUTES.DUCK_BREEDING]: 'header.breeding',
    [ROUTES.TURTLES_BREEDING]: 'header.turtles_breeding',
    [ROUTES.CANINES_BREEDING]: 'header.canines_breeding',
    [ROUTES.FELINES_BREEDING]: 'header.felines_breeding',
    [ROUTES.MUTANTS_BREEDING]: 'header.mutants_breeding',
    [ROUTES.EAGLES_BREEDING]: 'header.eagles_breeding',
    [ROUTES.BULLS_BREEDING]: 'header.bulls_breeding',
    [ROUTES.COLLECTIVE_FARMS]: 'header.collective_farms',
    [ROUTES.GUIDE.slice(0, -1)]: 'header.guide',
    [ROUTES.RAFFLE]: 'header.raffle',
    [ROUTES.BALANCE]: 'header.balance',
    [ROUTES.REFERRALS]: 'header.referrals',
    [ROUTES.HISTORY]: 'header.history',
    [ROUTES.SETTINGS]: 'header.settings',
    [ROUTES.BUY_EGG]: 'header.buy_egg',
    [ROUTES.BUY_EGG_EXCHANGES]: 'header.buy_egg',
    [ROUTES.ADMIN_HUNT_CAUGHT_EGGS]: 'header.admin_hunt_caught_eggs',
    [ROUTES.MARKETPLACE_RENT]: 'header.marketplace_rent',
    [ROUTES.POOL]: 'header.pool',
    [ROUTES.STATISTICS]: 'header.statistics',
    [ROUTES.BREEDING_CALCULATOR]: 'header.breeding_calculator',
    [ROUTES.ITEM_CRAFTING]: 'header.item_crafting',
};

const CUSTOM_PAGE_TITLE = 'pageTitle';

const usePageTitle = (): string => {
    const { t } = useTranslation();
    const { search, pathname } = useLocation();
    const customPageTitle = new URLSearchParams(search).get(CUSTOM_PAGE_TITLE);

    return customPageTitle || t(TITLES[pathname]);
};

export default usePageTitle;
