import { useMemo, VFC } from 'react';
import { useLocation } from 'react-router';

import HuntText from '$/components/duck-hunt/HuntText';
import TabsMenu from '$/components/TabsMenu';
import ROUTES from '$/constants/routes';

import { routeToTabMap, Tabs } from './config';
import st from './PageHeader.module.scss';

const PageHeader: VFC = () => {
    const { pathname } = useLocation();
    const items = useMemo(
        () => [
            {
                slug: Tabs.MARKETPLACE,
                title: 'Marketplace',
                to: ROUTES.HUNT_NEED_DUCK_MARKETPLACE,
            },
            {
                slug: Tabs.MY_DUCKS,
                title: 'My Ducks',
                to: ROUTES.HUNT_NEED_DUCK_MY_DUCKS,
            },
        ],
        [],
    );

    return (
        <header className={st.header}>
            <HuntText thin size="h2">
                You need a&nbsp;duck to play
            </HuntText>

            <TabsMenu
                className={st.tabs}
                contentClassName={st.tabsList}
                tabClassName={st.tab}
                items={items}
                current={routeToTabMap[pathname]}
            />
        </header>
    );
};

export default PageHeader;
