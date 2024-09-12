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
        <aside className={`${st.sidebar} sidebar-event`}>
            {isTablet && <HeaderActions className={`${st.actions} sidebar-event`} widgetClassName={st.balanceWidget} />}

            <div className={st.navContainer}>
                <SidebarNav className={`${st.sidebarContent} sidebar-event`} />
                <SidebarTechLinks className={`${st.techLinks} sidebar-event`} />
            </div>
        </aside>
    );

    if (isTablet) {
        return (
            <>
                <MetaVerseBtn />
                <MobileScrollerContainer contentClassName={`${st.scrollerContainer} sidebar-event`}>
                    {sidebar}
                </MobileScrollerContainer>
            </>
        );
    }

    return sidebar;
};

export default Sidebar;
