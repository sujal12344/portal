import { configureStore, Store } from '@reduxjs/toolkit';

import { isTest } from '$/browser/localStorage';

import authMiddleware from './middlewares/auth.middleware';
import settingsMiddleware from './middlewares/settings.middleware';
import { persistedState, saveState } from './persisted.store';
import reducers from './reducers/reducers';

function configureAppStore(): Store {
    const store = configureStore({
        devTools: isTest(),
        preloadedState: persistedState,
        reducer: reducers,
        middleware: (getDefaultMiddleware) =>
            getDefaultMiddleware({
                immutableCheck: isTest(),
                serializableCheck: isTest(),
            })
                .concat(settingsMiddleware)
                .concat(authMiddleware),
    });

    store.subscribe(() => {
        saveState({
            ...store.getState(),
            buyEggs: {
                depositLimit: { min: null, max: null },
            },
        });
    });
    return store;
}

export default configureAppStore;
