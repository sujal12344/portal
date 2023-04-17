import { VFC } from 'react';
import { Redirect } from 'react-router-dom';

import { ROUTES } from '$/constants';
import Layout from '$/components/duck-hunt/Layout';
import useAuth from '$/hooks/useAuth';

import MyDucks from './components/MyDucks';
import PageHeader from './components/PageHeader';

const MyDucksPage: VFC = () => {
    const { isAuth } = useAuth();

    if (!isAuth) {
        return <Redirect to={ROUTES.HUNT_MAP} />;
    }

    return (
        <Layout withHeader color="green">
            <PageHeader />

            <MyDucks />
        </Layout>
    );
};

export default MyDucksPage;
