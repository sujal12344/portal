import { ReactNode, useEffect, useState } from 'react';
import { QueryClient } from '@tanstack/react-query';
import type { Store } from 'redux';

import { ErrorBoundary } from '$/services/LoggerService';
import appConfigsService from '$/services/api/app-configs';

import ReactQueryProvider from './ReactQueryProvider';
import ReactReduxProvider from './ReactReduxProvider';
import RecoilProvider from './RecoilProvider';

interface Props {
    reduxStore: Store;
    queryClient: QueryClient;
    children: ReactNode;
}

const configsPromise = appConfigsService.fetchConfigs();

const AppProvider = ({ queryClient, reduxStore, children }: Props): JSX.Element => {
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        configsPromise.finally(() => {
            setIsLoaded(true);
        });
    }, []);

    return (
        <ErrorBoundary>
            <ReactReduxProvider store={reduxStore}>
                <ReactQueryProvider queryClient={queryClient}>
                    <RecoilProvider>{isLoaded && children}</RecoilProvider>
                </ReactQueryProvider>
            </ReactReduxProvider>
        </ErrorBoundary>
    );
};

export default AppProvider;
