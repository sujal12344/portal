import settings from './settings.middleware';
import auth from './auth.middleware';
import warsMiddleware from './wars.middleware';
import buyEggsMiddleware from './buyEggs.middleware';

export default [settings, auth, warsMiddleware, buyEggsMiddleware];
