import { VFC } from 'react';
import { Redirect } from 'react-router-dom';

import Layout from '$/components/duck-hunt/Layout';
import Marketplace from '$/components/duck-hunt/Marketplace';
import { ROUTES } from '$/constants';
import useAuth from '$/hooks/useAuth';

import PageHeader from './components/PageHeader';

const MarketDucksPage: VFC = () => {
    const { isAuth } = useAuth();

    if (!isAuth) {
        return <Redirect to={ROUTES.HUNT_MAP} />;
    }

    return (
        <Layout withHeader color="blue">
            <PageHeader />

            <Marketplace />
        </Layout>
    );
};

export default MarketDucksPage;
