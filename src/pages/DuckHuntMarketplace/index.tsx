import { VFC } from 'react';

import Layout from '$/components/duck-hunt/Layout';
import Marketplace from '$/components/duck-hunt/Marketplace';
import EggBalance from '$/components/duck-hunt/EggBalance';

import st from './DuckHuntMarketplace.module.scss';

const DuckHuntMarketplace: VFC = () => (
    <Layout withPageHeader title="Marketplace" color="green">
        <div className={st.balance}>
            <EggBalance />
        </div>

        <Marketplace />
    </Layout>
);

export default DuckHuntMarketplace;
