import { VFC } from 'react';

import Layout from '$/components/duck-hunt/Layout';

import EarnedBlock from './components/EarnedBlock';
import History from './components/History';

const DuckHuntRewards: VFC = () => (
    <Layout withPageHeader title="Rewards" color="green">
        <EarnedBlock />

        <History />
    </Layout>
);

export default DuckHuntRewards;
