import { ButtonColor } from '$/components/common/Button';
import { IMAGES_SERVICE_URL } from '$/constants';
import ROUTES from '../../constants/routes';

export const DEFAULT_FARM_TAB = 'all';
export const DEFAULT_PAGE = '1';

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
        title: 'empty.onboarding',
        icon: `${IMAGES_SERVICE_URL}/api/images/DUCK-WWWWZEUS-JU.svg`,
        color: 'green',
    },
    {
        id: 'guide',
        href: ROUTES.GUIDE,
        title: 'empty.guide',
        icon: '/svg/button-circles/guide.svg',
        color: 'violet',
    },
    {
        id: 'marketplace',
        href: ROUTES.MARKETPLACE_OFFERS,
        title: 'empty.buy',
        icon: '/svg/button-circles/marketplace.svg',
        color: 'pink',
        params: { nft: 'Duck' },
    },
    {
        id: 'hatch',
        href: ROUTES.HATCH_DUCK,
        title: 'empty.hatch',
        icon: '/svg/button-circles/eggs.svg',
        color: 'yellow',
        params: { nft: 'Duck' },
    },
];
