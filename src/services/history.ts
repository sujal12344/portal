import { createBrowserHistory } from 'history';

const history = createBrowserHistory({
    basename: process.env.NODE_ENV === 'development' ? '/' : PUBLIC_URL || '/',
});

export default history;
