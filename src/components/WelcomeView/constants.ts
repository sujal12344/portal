import { ButtonColor } from '$/components/common/Button';
import { IMAGES_SERVICE_URL } from '$/constants';
import ROUTES from '../../constants/routes';

export const DEFAULT_FARM_TAB = 'all';
export const DEFAULT_PAGE = '1';

export const WELCOME_ICONS: Record<string, string> = {
    EGGS: '/svg/button-circles/eggs.svg',
    GUIDE: '/svg/button-circles/guide.svg',
    MARKETPLACE: '/svg/button-circles/marketplace.svg',
    ZEUS_JACKPOT_DUCK: `${IMAGES_SERVICE_URL}/api/images/DUCK-WWWWZEUS-JU.svg`,
};

export const WELCOME_TRANSLATION_KEYS: Record<string, string> = {
    ONBOARDING: 'empty.onboarding',
    GUIDE: 'empty.guide',
    BUY: 'empty.buy',
    HATCH: 'empty.hatch',
    CALCULATOR: 'empty.calculator',
    BUY_ITEMS_TEXT: 'empty.buy_items_text',
};

export const WELCOME_LINK_COLORS: Record<string, ButtonColor> = {
    GREEN: 'green',
    VIOLET: 'violet',
    PINK: 'pink',
    YELLOW: 'yellow',
};

export interface WelcomeLinkConfig {
    id: string;
    href: string;
    title: string;
    icon: string;
    color: ButtonColor;
    params?: Record<string, string | number>;
}

export const WELCOME_LINKS: WelcomeLinkConfig[] = [
    {
        id: 'onboarding',
        href: ROUTES.ONBOARDING,
        title: WELCOME_TRANSLATION_KEYS.ONBOARDING,
        icon: WELCOME_ICONS.ZEUS_JACKPOT_DUCK,
        color: WELCOME_LINK_COLORS.GREEN,
    },
    {
        id: 'guide',
        href: ROUTES.GUIDE,
        title: WELCOME_TRANSLATION_KEYS.GUIDE,
        icon: WELCOME_ICONS.GUIDE,
        color: WELCOME_LINK_COLORS.VIOLET,
    },
    {
        id: 'marketplace',
        href: ROUTES.MARKETPLACE_OFFERS,
        title: WELCOME_TRANSLATION_KEYS.BUY,
        icon: WELCOME_ICONS.MARKETPLACE,
        color: WELCOME_LINK_COLORS.PINK,
        params: { nft: 'Duck' },
    },
    {
        id: 'hatch',
        href: ROUTES.HATCH_DUCK,
        title: WELCOME_TRANSLATION_KEYS.HATCH,
        icon: WELCOME_ICONS.EGGS,
        color: WELCOME_LINK_COLORS.YELLOW,
        params: { nft: 'Duck' },
    },
];
