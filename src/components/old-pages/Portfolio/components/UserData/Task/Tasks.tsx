import { Nav, NavItem, NavLink, TabContent, TabPane } from 'reactstrap';
import { useState } from 'react';
import cn from 'classnames';

import { ContractIntegerData } from '$shared/types';

import DailyTasks from './DailyTasks/DailyTasks';
import WeeklyTasks from './WeeklyTasks/WeeklyTasks';
import st from './tasks.module.scss';

interface TasksProps {
    userAddress: string;
    tasksRewards: ContractIntegerData[];
}
const Tasks = ({ userAddress, tasksRewards }: TasksProps): React.ReactElement => {
    const [activeTab, setActiveTab] = useState('1');

    const toggleTab = (tab: string) => {
        if (activeTab !== tab) {
            setActiveTab(tab);
        }
    };

    return (
        <div className={st.tabContainer}>
            <Nav tabs className={st.navContainer}>
                <NavItem className={st.navItem}>
                    <NavLink className={cn(st.navLink, { active: activeTab === '1' })} onClick={() => toggleTab('1')}>
                        Daily
                    </NavLink>
                </NavItem>
                <NavItem className={st.navItem}>
                    <NavLink className={cn(st.navLink, { active: activeTab === '2' })} onClick={() => toggleTab('2')}>
                        Weekly
                    </NavLink>
                </NavItem>
            </Nav>
            <TabContent className={st.tabContentContainer} activeTab={activeTab}>
                <TabPane tabId="1">
                    <DailyTasks userAddress={userAddress} tasksRewards={tasksRewards} />
                </TabPane>
                <TabPane tabId="2">
                    <WeeklyTasks userAddress={userAddress} tasksRewards={tasksRewards} />
                </TabPane>
            </TabContent>
        </div>
    );
};

export default Tasks;
