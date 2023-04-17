import React, { FC } from 'react';

import useWindowSize from '$/hooks/useWindowSize';
import MobileScrollerContainer from '$/components/common/MobileScrollerContainer';

import SidebarNav from '../SidebarNav';
import MetaVerseBtn from '../MetaVerseBtn';
import HeaderActions from '../HeaderActions';
import SidebarTechLinks from '../SidebarTechLinks';
import st from './Sidebar.module.scss';

const Sidebar: FC = () => {
    const { isTablet } = useWindowSize();

    const sidebar = (
        <aside className={st.sidebar}>
            {isTablet && <HeaderActions className={st.actions} widgetClassName={st.balanceWidget} />}

            <div className={st.navContainer}>
                <SidebarNav className={st.sidebarContent} />
                <SidebarTechLinks className={st.techLinks} />
            </div>
        </aside>
    );

    if (isTablet) {
        return (
            <>
                <MetaVerseBtn />
                <MobileScrollerContainer contentClassName={st.scrollerContainer}>{sidebar}</MobileScrollerContainer>
            </>
        );
    }

    return sidebar;
};

export default Sidebar;
