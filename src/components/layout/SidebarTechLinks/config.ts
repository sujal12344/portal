import icoHistory from '$/assets/svg/history.svg';
import icoLogout from '$/assets/svg/logout.svg';
import icoReferrals from '$/assets/svg/referrals.svg';
import icoSettings from '$/assets/svg/settings.svg';
import ROUTES from '$/constants/routes';
import getUrl from '$/utils/getUrl';

interface IGetAdditionalItems {
    address: string;
    logOut: () => void;
}

type TGetAdditionalItems = Array<{
    i18nKey: string;
    to: string;
    icon: string;
    onClick?: () => void;
}>;

const getAdditionalItems = ({ address, logOut }: IGetAdditionalItems): TGetAdditionalItems => {
    const items: TGetAdditionalItems = [
        {
            i18nKey: 'header.history',
            icon: icoHistory,
            to: ROUTES.HISTORY,
        },
        {
            i18nKey: 'header.referrals',
            icon: icoReferrals,
            to: getUrl(ROUTES.REFERRALS, { address }),
        },
        {
            i18nKey: 'header.settings',
            icon: icoSettings,
            to: getUrl(ROUTES.SETTINGS, { address }),
        },
    ];

    if (address) {
        items.push({
            i18nKey: 'header.logout',
            icon: icoLogout,
            to: ROUTES.LOGIN,
            onClick: logOut,
        });
    }

    return items;
};

export default getAdditionalItems;
