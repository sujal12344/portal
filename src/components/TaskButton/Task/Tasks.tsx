import cn from 'classnames';
import { useState } from 'react';
import { Nav, NavItem, NavLink, TabContent, TabPane } from 'reactstrap';
import { useTranslation } from 'react-i18next';

import { ContractIntegerData } from '$shared/types';

import DailyTasks from './DailyTasks/DailyTasks';
import WeeklyTasks from './WeeklyTasks/WeeklyTasks';
import st from './tasks.module.scss';

interface TasksProps {
    userAddress: string;
    tasksRewards: ContractIntegerData[];
}
const Tasks = ({ userAddress, tasksRewards }: TasksProps): React.ReactElement => {
    const { t } = useTranslation('translations');
    const [activeTab, setActiveTab] = useState('1');

    const toggleTab = (tab: string) => {
        if (activeTab !== tab) {
            setActiveTab(tab);
        }
    };

    return (
        <div className={`${st.tabContainer} scrollbar-event`}>
            <Nav tabs className={st.navContainer}>
                <NavItem className={cn(st.navItem, activeTab === '1' ? 'bg-light' : 'xmas-bg-dark')}>
                    <NavLink className={cn(st.navLink, { active: activeTab === '1' })} onClick={() => toggleTab('1')}>
                        {t('tasks.daily')}
                    </NavLink>
                </NavItem>
                <NavItem className={cn(st.navItem, activeTab === '2' ? 'bg-light' : 'xmas-bg-dark')}>
                    <NavLink className={cn(st.navLink, { active: activeTab === '2' })} onClick={() => toggleTab('2')}>
                        {t('tasks.weekly')}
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
