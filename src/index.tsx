/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import * as dayjs from 'dayjs';
import axios from 'axios';

import { createRoot } from 'react-dom/client';
import duration from 'dayjs/plugin/duration';
import LocalizedFormat from 'dayjs/plugin/localizedFormat';

import { AuthDataSignService } from '$/services/authentication';
import queryClient from '$/services/query-client';
import { store } from '$/store';

import './i18n';
import App from './App';
import AppProvider from './providers';

declare global {
    interface Window {
        buyEggGetAssetBalance: any;
        timeStart: any;
        __REDUX_DEVTOOLS_EXTENSION_COMPOSE__: any;
    }
}

dayjs.extend(LocalizedFormat);
dayjs.extend(duration);

axios.interceptors.request.use((config) => ({
    ...config,
    params: config.params ? { ...config.params, ...AuthDataSignService.authParams } : AuthDataSignService.authParams,
}));

const root = createRoot(document.getElementById('app'));

root.render(
    <AppProvider reduxStore={store} queryClient={queryClient}>
        <App />
    </AppProvider>,
);
