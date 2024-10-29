import icoHistory from '$/assets/sprite/history.svg';
import icoLogout from '$/assets/sprite/logout.svg';
import icoReferrals from '$/assets/sprite/referrals.svg';
import icoSettings from '$/assets/sprite/settings.svg';
import ROUTES from '$/constants/routes';
import { TSVG } from '$/types/svg';
import getUrl from '$/utils/getUrl';

interface IGetAdditionalItems {
    address: string;
    logOut: () => void;
}

type TGetAdditionalItems = Array<{
    i18nKey: string;
    to: string;
    icon: TSVG;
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
