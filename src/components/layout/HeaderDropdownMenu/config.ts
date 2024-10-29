import { toast } from 'react-toastify';

import ROUTES from '$/constants/routes';
import { copyToClipboard } from '$/services/utils';
import getUrl from '$/utils/getUrl';

export const SETTINGS = {
    points: ['tr', 'br'],
    offset: [1, 0],
    overflow: {
        adjustX: true,
        adjustY: true,
        alwaysByViewport: true,
    },
};

const copyReferralLink = (address) => {
    copyToClipboard(`${window.location.origin}/${address}`);

    toast('Your referral link was copied to the clipboard', {
        type: 'success',
        position: 'top-right',
    });
};

const copyAddress = (address) => {
    copyToClipboard(address);

    toast('Your address was copied to the clipboard', {
        type: 'success',
        position: 'top-right',
    });
};

interface IGetItems {
    address: string;
    logOut: () => void;
}

type TGetItems = Array<{
    i18nKey: string;
    to?: string;
    onClick?: () => void;
}>;

export const getItems = ({ address, logOut }: IGetItems): TGetItems => [
    {
        i18nKey: 'header.balance',
        to: getUrl(ROUTES.BALANCE),
    },
    {
        i18nKey: 'header.history',
        to: getUrl(ROUTES.HISTORY),
    },
    {
        i18nKey: 'header.referrals',
        to: getUrl(ROUTES.REFERRALS, { address }),
    },
    {
        i18nKey: 'header.settings',
        to: getUrl(ROUTES.SETTINGS, { address }),
    },
    {
        i18nKey: 'header.copy_address',
        onClick: () => copyAddress(address),
    },
    {
        i18nKey: 'header.copy_referral_link',
        onClick: () => copyReferralLink(address),
    },
    {
        to: ROUTES.LOGIN,
        i18nKey: 'header.logout',
        onClick: logOut,
    },
];
