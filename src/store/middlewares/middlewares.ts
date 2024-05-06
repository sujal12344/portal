import settings from './settings.middleware';
import auth from './auth.middleware';
import warsMiddleware from './wars.middleware';

export default [settings, auth, warsMiddleware];
