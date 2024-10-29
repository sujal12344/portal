import { useCallback, useState } from 'react';

import BackLink from '$/components/common/BackLink';
import HuntText from '$/components/duck-hunt/HuntText';
import Layout from '$/components/duck-hunt/Layout';
import ProfileLink from '$/components/duck-hunt/ProfileLink';
import TabsMenu from '$/components/TabsMenu';
import useLeaderboard from '$/hooks/hunt/useLeaderboard';
import { LeaderboardEnum } from '$/types/hunt';

import LeaderboardTable from './components/LeaderboardTable/index';
import st from './DuckHuntLeaderboardPage.module.scss';

const tabs = [
    {
        slug: LeaderboardEnum.ALL_LEVELS,
        title: 'All levels',
    },
    {
        slug: LeaderboardEnum.YOUR_LEVEL,
        title: 'Your level',
    },
];

const DuckHuntLeaderboardPage = (): JSX.Element => {
    const [activeTab, setActiveTab] = useState(LeaderboardEnum.ALL_LEVELS);
    const { data = [] } = useLeaderboard(activeTab);

    const handleTabChange = useCallback((newTab) => {
        setActiveTab(newTab);
    }, []);

    return (
        <Layout className={st.layout}>
            <header className={st.header}>
                <BackLink className={st.backLink} />

                <HuntText size="h5" className={st.title}>
                    Leaderboard
                </HuntText>

                <div className={st.profile}>
                    <ProfileLink />
                </div>
            </header>

            <TabsMenu
                withoutScrollOnMobile
                items={tabs}
                current={activeTab}
                onChange={handleTabChange}
                className={st.tabs}
                tabClassName={st.tab}
            />

            <LeaderboardTable className={st.table} data={data} />
        </Layout>
    );
};

export default DuckHuntLeaderboardPage;
