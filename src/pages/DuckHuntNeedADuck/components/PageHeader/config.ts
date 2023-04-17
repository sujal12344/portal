import ROUTES from '$/constants/routes';

export enum Tabs {
    MARKETPLACE = 'marketplace',
    MY_DUCKS = 'my-ducks',
}

export const routeToTabMap = {
    [ROUTES.HUNT_NEED_DUCK]: Tabs.MARKETPLACE,
    [ROUTES.HUNT_NEED_DUCK_MARKETPLACE]: Tabs.MARKETPLACE,
    [ROUTES.HUNT_NEED_DUCK_MY_DUCKS]: Tabs.MY_DUCKS,
};
