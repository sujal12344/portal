import React, { type ReactNode } from 'react';
import type { Store } from 'redux';
import { Provider } from 'react-redux';

interface Props {
    store: Store;
    children: ReactNode;
}

const ReactReduxProvider = ({ store, children }: Props): JSX.Element => <Provider store={store}>{children}</Provider>;

export default ReactReduxProvider;
