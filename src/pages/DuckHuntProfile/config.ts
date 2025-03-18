import { generatePath } from 'react-router-dom';

import { COMMUNITY_LINK, TELEGRAM_LINK, TWITTER_LINK } from '$shared/constants';

import ROUTES from '$/constants/routes';

type Block = {
    type: string;
    list: Array<{
        external: boolean;
        href: string;
        title: string;
        onClick?: () => void;
    }>;
};

const getLinks = (address: addressId, logOut: () => void): Block[] => [
    {
        type: 'main',
        list: [
            {
                external: false,
                href: ROUTES.HUNT_MARKETPLACE,
                title: 'Marketplace',
            },
            {
                external: false,
                href: ROUTES.BUY_EGG,
                title: 'Get EGG',
            },
        ],
    },
    {
        type: 'personal',
        list: [
            {
                external: false,
                href: generatePath(ROUTES.NEW_FARM_DUCKS, { address, tab: 'all', page: null }),
                title: 'Farm',
            },
            {
                external: false,
                href: ROUTES.HATCH_DUCK,
                title: 'Incubator',
            },
            {
                external: false,
                href: ROUTES.BREEDING,
                title: 'Breeding',
            },
        ],
    },
    {
        type: 'socials',
        list: [
            {
                external: true,
                href: TWITTER_LINK,
                title: 'Twitter',
            },
            {
                external: true,
                href: COMMUNITY_LINK,
                title: 'Community Chat',
            },
            {
                external: true,
                href: TELEGRAM_LINK,
                title: 'Telegram',
            },
        ],
    },
    {
        type: 'logout',
        list: [
            {
                external: false,
                href: ROUTES.HUNT,
                title: 'Logout',
                onClick: logOut,
            },
        ],
    },
];

export default getLinks;
