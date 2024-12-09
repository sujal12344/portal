import { useEffect } from 'react';
import { Router } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';

import 'react-toastify/dist/ReactToastify.css';
// TODO: DO NOT SWAP THOSE IT WILL KILL THE UI
import './styles/bootstrap.scss';
import './styles/app.scss';

import { isWebpSupported } from '$/browser/webp';
import NewsModal from '$/components/modals/NewsModal';
import useAppConfig from '$/hooks/useAppConfig';
import useDynamicVh from '$/hooks/useDynamicVh';
import UnderConstructionPage from '$/pages/UnderConstructionPage';
import history from '$/services/history';

import '$/styles/global.css';
import useEventStyles from './hooks/features/useEventStyles';
import Routes from './Routes';
import './Vendor';
import CustomAnimations from './customAnimations';

const App = (): JSX.Element => {
    useDynamicVh();
    useEventStyles();

    const isUnderConstruction = useAppConfig('DEV', 'DISABLE_UI');

    useEffect(() => {
        isWebpSupported();
    }, []);

    if (isUnderConstruction) {
        return <UnderConstructionPage />;
    }

    return (
        <Router history={history}>
            <CustomAnimations />
            <Routes />
            <NewsModal />
            <ToastContainer position="top-right" />
        </Router>
    );
};

export default App;
