import { useEffect } from 'react';
import { BrowserRouter as Router } from 'react-router-dom';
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

import '$/styles/global.css';
import '$/styles/socials.scss';
import useEventStyles from './hooks/features/useEventStyles';
import BrowserRoutes from './Routes';
import './Vendor';
import CustomAnimations from './customAnimations';
import TaskCompletionProvider from './providers/TaskCompletionProvider';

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
        <Router>
            <TaskCompletionProvider>
                <CustomAnimations />
                <BrowserRoutes />
                <NewsModal />
                <ToastContainer position="top-right" />
            </TaskCompletionProvider>
        </Router>
    );
};

export default App;
